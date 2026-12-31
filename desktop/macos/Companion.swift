import AppKit
import WebKit

// WKWebView is just the canvas. This panel and its hit plane never become text recipients.
private final class PetPanel: NSPanel {
    override var canBecomeKey: Bool { false }
    override var canBecomeMain: Bool { false }
}

private final class HitPlane: NSView {
    weak var owner: Companion?
    private var anchor: (point: CGPoint, origin: CGPoint)?
    private var dragging = false
    var trackingDrag: Bool { anchor != nil }

    override var isFlipped: Bool { true }
    override var acceptsFirstResponder: Bool { false }
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
    override func mouseDown(with event: NSEvent) {
        guard let panel = window else { return }
        dragging = false
        anchor = (panel.convertPoint(toScreen:event.locationInWindow), panel.frame.origin)
    }

    override func mouseDragged(with event: NSEvent) {
        guard let panel = window, let a = anchor else { return }
        let pos = panel.convertPoint(toScreen:event.locationInWindow)
        let dx = pos.x - a.point.x, dy = pos.y - a.point.y
        if !dragging && hypot(dx,dy) < 4 { return }
        dragging = true
        guard owner?.options.locked == false else { return }
        panel.setFrameOrigin(CGPoint(x:(a.origin.x + dx).rounded(), y:(a.origin.y + dy).rounded()))
    }

    override func mouseUp(with event: NSEvent) {
        guard anchor != nil else { return }
        anchor = nil
        if dragging {
            if owner?.options.locked == false { owner?.dock(at:window?.convertPoint(toScreen:event.locationInWindow)) }
        } else {
            owner?.tap(at:convert(event.locationInWindow,from:nil))
        }
        dragging = false
    }

    override func rightMouseDown(with event: NSEvent) {
        if let menu = owner?.commands { NSMenu.popUpContextMenu(menu,with:event,for:self) }
    }
}

final class Companion: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKScriptMessageHandler {
    let preview: Bool
    fileprivate private(set) var options = Options()
    fileprivate let commands = NSMenu()
    private let parent = getppid()
    private let panel = PetPanel(contentRect:CGRect(origin:.zero,size:Options().dimensions),
                                 styleMask:[.borderless,.nonactivatingPanel], backing:.buffered,defer:false)
    private let hit = HitPlane()
    private var web: WKWebView!
    private var status: NSStatusItem?
    private var hot = [CGRect]()
    private var queued = [Message]()
    private var loaded = false
    private var ready = false
    private var configured = false
    private var sleeping = false
    private var stopped = false
    private var initialLoad = true
    private var hitClock: Timer?
    private var watchdog: Timer?
    private var keeperHint: String?
    private var taskLink = false
    private var hintRevision = 0

    init(preview: Bool) {
        self.preview = preview
        super.init()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        let file = URL(fileURLWithPath:CommandLine.arguments[0]).resolvingSymlinksInPath().deletingLastPathComponent()
            .appendingPathComponent("index.html")
        guard let html = try? String(contentsOf:file,encoding:.utf8) else { quit(); return }

        panel.title = "Whale Trail · 鲸迹"
        panel.isOpaque = false
        panel.hasShadow = false
        panel.backgroundColor = .clear
        panel.hidesOnDeactivate = false
        panel.isReleasedWhenClosed = false
        panel.becomesKeyOnlyIfNeeded = true
        panel.ignoresMouseEvents = true
        panel.isMovable = false
        panel.animationBehavior = .none
        panel.level = options.topmost ? .floating : .normal
        panel.collectionBehavior = [.canJoinAllSpaces,.stationary,.ignoresCycle,.fullScreenNone]
        dock(reset:true)

        let cfg = WKWebViewConfiguration()
        cfg.websiteDataStore = .nonPersistent()
        cfg.preferences.javaScriptCanOpenWindowsAutomatically = false
        cfg.userContentController.add(self,name:"whale")
        let root = NSView(frame:panel.contentRect(forFrameRect:panel.frame))
        panel.contentView = root
        web = WKWebView(frame:root.bounds,configuration:cfg)
        web.autoresizingMask = [.width,.height]
        web.navigationDelegate = self
        web.underPageBackgroundColor = .clear
        // macOS 26 exposes WebKit's backing fill only through the underscored
        // selector. Keep the page transparent over the user's actual desktop.
        if web.responds(to:NSSelectorFromString("setDrawsBackground:")) ||
           web.responds(to:NSSelectorFromString("_setDrawsBackground:")) {
            web.setValue(false,forKey:"drawsBackground")
        }
        root.addSubview(web)
        hit.frame = root.bounds
        hit.autoresizingMask = [.width,.height]
        hit.owner = self
        root.addSubview(hit)

        // No file URL or directory grants. The one local HTML document is self-contained.
        let policy = "<!doctype html><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'; object-src 'none'\">"
        web.loadHTMLString(policy + html,baseURL:nil)
        NotificationCenter.default.addObserver(self,selector:#selector(displayChange),
            name:NSApplication.didChangeScreenParametersNotification,object:nil)
        let workspace = NSWorkspace.shared.notificationCenter
        workspace.addObserver(self,selector:#selector(sleep),name:NSWorkspace.willSleepNotification,object:nil)
        workspace.addObserver(self,selector:#selector(wake),name:NSWorkspace.didWakeNotification,object:nil)
        if preview {
            receive(options.message)
        } else {
            let timer = Timer(timeInterval:2,repeats:true) { [weak self] _ in
                if let self = self, self.parent != getppid() || self.parent <= 1 { self.quit() }
            }
            watchdog = timer
            RunLoop.main.add(timer,forMode:.common)
        }
    }

    func applicationWillTerminate(_ notification: Notification) {
        watchdog?.invalidate()
        hitClock?.invalidate()
        NotificationCenter.default.removeObserver(self)
        NSWorkspace.shared.notificationCenter.removeObserver(self)
        if let status = status { NSStatusBar.system.removeStatusItem(status) }
        web?.configuration.userContentController.removeScriptMessageHandler(forName:"whale")
        panel.orderOut(nil)
    }

    func quit() {
        guard !stopped else { return }
        stopped = true
        NSApp.terminate(nil)
    }

    private func send(_ packet: [String:String]) {
        guard !preview && !stopped, var data = try? JSONSerialization.data(withJSONObject:packet) else { return }
        data.append(10)
        do { try FileHandle.standardOutput.write(contentsOf:data) } catch { quit() }
    }

    // Only the initial load can navigate, and it cannot load a page from the web.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if initialLoad && navigationAction.targetFrame?.isMainFrame == true
                && navigationAction.request.url?.absoluteString == "about:blank" {
            initialLoad = false
            decisionHandler(.allow)
        } else { decisionHandler(.cancel) }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        loaded = true
        for message in queued { forward(message) }
        queued.removeAll()
    }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { quit() }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { quit() }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { quit() }

    func receive(_ message: Message) {
        guard !stopped, let type = message["type"] as? String else { return }
        switch type {
        case "quit": quit(); return
        case "config":
            let old = options
            options = Options(message)
            configured = true
            if web != nil {
                if old.size != options.size { resize() }
                panel.level = options.topmost ? .floating : .normal
                if ready { refresh() }
            }
        case "act":
            guard let kind = message["kind"] as? String, Protocol33.actions.contains(kind) else { return }
        case "port":
            let linked = message["port"] is Message
            if taskLink != linked { taskLink = linked; fillMenu() }
        case "notice", "daily": break
        default: return
        }
        forward(message)
        presentIfReady()
    }

    private func forward(_ message: Message) {
        if loaded {
            // HitPlane handles drags on top of WebKit, so WebKit cannot show its own
            // title. Reuse the localized character label only when a signal or
            // locale can change. No per-frame WebKit requests or new IPC messages.
            let kind = message["type"] as? String
            let describe = kind == "port" || kind == "config"
            if describe { hintRevision += 1 }
            let revision = hintRevision
            let script = "window.whaleReceive(packet)" + (describe ? ";return document.getElementById('keeper').title" : "")
            web.callAsyncJavaScript(script,arguments:["packet":message],in:nil,in:.page) { [weak self] result in
                guard let self = self else { return }
                if case .failure = result { self.quit(); return }
                guard describe, revision == self.hintRevision, case .success(let value) = result else { return }
                let title = value as? String ?? ""
                self.keeperHint = title.isEmpty || self.options.hidden ? nil : title
                self.updateHit()
            }
        } else if queued.count < 32 { queued.append(message) }
        else { quit() }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard !stopped, message.frameInfo.isMainFrame, message.name == "whale",
              let m = message.body as? Message, let type = m["type"] as? String else { return }
        if type == "ready" {
            ready = true
            presentIfReady()
        } else if type == "hit" {
            hot = Protocol33.hotAreas(m,viewport:hit.bounds)
            updateHit()
        } else if ready && configured, let outbound = Protocol33.outbound(m) {
            if preview && type == "command" { previewCommand(outbound["kind"]!) }
            else if type == "command", let kind = outbound["kind"], ["handoff","review"].contains(kind) { handoff(kind) }
            else { send(outbound) }
        }
    }

    private func presentIfReady() {
        guard ready && configured && status == nil else { return }
        status = NSStatusBar.system.statusItem(withLength:NSStatusItem.squareLength)
        status?.button?.image = Self.whaleIcon()
        status?.button?.toolTip = "Whale Trail · 鲸迹"
        status?.menu = commands
        refresh()
        send(["type":"ready"])
    }

    private func refresh() {
        fillMenu()
        let visible = !options.hidden && !sleeping
        if visible {
            if !panel.isVisible { panel.orderFrontRegardless() }
        } else if panel.isVisible { panel.orderOut(nil) }
        let interactive = visible && !options.passthrough
        if !interactive {
            hitClock?.invalidate()
            hitClock = nil
            hit.toolTip = nil
            panel.ignoresMouseEvents = true
        } else if hitClock == nil {
            // Only inspect pointer coordinates relative to our own panel. No event tap,
            // accessibility permission, global keyboard input or other apps' clicks.
            let timer = Timer(timeInterval:1/30.0,repeats:true) { [weak self] _ in self?.updateHit() }
            hitClock = timer
            RunLoop.main.add(timer,forMode:.common)
            updateHit()
        }
    }

    private func updateHit() {
        if hitClock == nil || hit.trackingDrag { return }
        let point = hit.convert(panel.mouseLocationOutsideOfEventStream,from:nil)
        let ignore = !hot.contains { $0.contains(point) }
        let hint = ignore ? nil : keeperHint
        if hit.toolTip != hint { hit.toolTip = hint }
        if panel.ignoresMouseEvents != ignore { panel.ignoresMouseEvents = ignore }
    }

    fileprivate func tap(at p: CGPoint) {
        guard !options.passthrough && !options.hidden else { return }
        web.callAsyncJavaScript("document.elementFromPoint(x,y)?.dispatchEvent(new MouseEvent('click',{clientX:x,clientY:y,bubbles:true,cancelable:true}))",
                                arguments:["x":p.x,"y":p.y],in:nil,in:.page,completionHandler:nil)
    }

    private func resize() {
        guard let screen = panel.screen ?? NSScreen.main else { return }
        let area = screen.visibleFrame
        let frame = panel.frame
        let next = options.dimensions
        let x = frame.midX < area.midX ? frame.minX : frame.maxX - next.width
        let y = frame.midY < area.midY ? frame.minY : frame.maxY - next.height
        hot.removeAll()
        panel.setFrame(options.place(inside:area,near:CGPoint(x:x,y:y)),display:true)
        updateHit()
    }

    fileprivate func dock(at cursor: CGPoint? = nil, reset: Bool = false) {
        let screen = cursor.flatMap { p in NSScreen.screens.first { $0.frame.contains(p) } }
        guard let screen = screen ?? (reset ? NSScreen.screens.first : panel.screen) ?? NSScreen.main else { return }
        let desired = reset ? nil : panel.frame.origin
        panel.setFrame(options.place(inside:screen.visibleFrame,near:desired,snap:cursor != nil),display:true)
    }

    @objc private func displayChange() { dock() }
    @objc private func sleep() { sleeping = true; if status != nil { refresh() } }
    @objc private func wake() { sleeping = false; dock(); if status != nil { refresh() } }

    // Native template icon follows the system menu bar contrast automatically.
    private static func whaleIcon() -> NSImage {
        let image = NSImage(size:NSSize(width:20,height:18),flipped:false) { _ in
            NSColor.black.setStroke()
            let outline = NSBezierPath()
            outline.lineWidth = 1.45
            outline.lineCapStyle = .round
            outline.lineJoinStyle = .round
            outline.move(to:NSPoint(x:1.5,y:8))
            outline.curve(to:NSPoint(x:10.2,y:10), controlPoint1:NSPoint(x:2,y:12.4), controlPoint2:NSPoint(x:8.5,y:12.2))
            outline.curve(to:NSPoint(x:15.2,y:8.1), controlPoint1:NSPoint(x:12.1,y:8), controlPoint2:NSPoint(x:13.2,y:7.9))
            outline.curve(to:NSPoint(x:13.1,y:12.6), controlPoint1:NSPoint(x:15,y:10.2), controlPoint2:NSPoint(x:13,y:10.7))
            outline.curve(to:NSPoint(x:16,y:11), controlPoint1:NSPoint(x:14.2,y:12.8), controlPoint2:NSPoint(x:15.5,y:12.3))
            outline.curve(to:NSPoint(x:18.9,y:13.4), controlPoint1:NSPoint(x:16.7,y:12.6), controlPoint2:NSPoint(x:17.7,y:13.1))
            outline.curve(to:NSPoint(x:16.5,y:8.6), controlPoint1:NSPoint(x:19.1,y:10.6), controlPoint2:NSPoint(x:17.4,y:9.6))
            outline.curve(to:NSPoint(x:8,y:2.4), controlPoint1:NSPoint(x:15.7,y:4.9), controlPoint2:NSPoint(x:12.5,y:2.4))
            outline.curve(to:NSPoint(x:1.5,y:8), controlPoint1:NSPoint(x:4,y:2.4), controlPoint2:NSPoint(x:1.4,y:4.5))
            outline.line(to:NSPoint(x:4.8,y:6.1))
            outline.move(to:NSPoint(x:6,y:13.4)); outline.line(to:NSPoint(x:4.5,y:15.3))
            outline.move(to:NSPoint(x:8.4,y:13.6)); outline.line(to:NSPoint(x:10.5,y:16.1))
            outline.stroke()
            NSColor.black.setFill()
            NSBezierPath(ovalIn:NSRect(x:5.7,y:7.3,width:1.9,height:1.9)).fill()
            return true
        }
        image.isTemplate = true
        return image
    }

    private func fillMenu() {
        commands.removeAllItems()
        func item(_ id:String, _ zh:String, _ en:String, _ selected:Bool = false) {
            let entry = NSMenuItem(title:options.english ? en : zh,action:#selector(invoke(_:)),keyEquivalent:"")
            entry.representedObject = id
            entry.target = self
            entry.state = selected ? .on : .off
            commands.addItem(entry)
        }
        if options.hidden { item("show","显示伙伴","Show companions") }
        else {
            if taskLink && !preview {
                item("review","查看任务","View tasks")
                commands.addItem(.separator())
            }
            item("cuddle","抱抱小猫","Cuddle the kitten")
            item("play","陪小猫玩","Play with the kitten")
            item("wave","挥挥手","Wave hello")
            commands.addItem(.separator())
            item("small","小","Small",options.size == 1)
            item("medium","中","Medium",options.size == 2)
            item("large","大","Large",options.size == 3)
            commands.addItem(.separator())
            item("top","保持置顶","Keep on top",options.topmost)
            item("lock","锁定位置","Lock position",options.locked)
            item("pass","鼠标穿透","Click through",options.passthrough)
            item("reset","回到主屏右下角","Return to main display")
            item("hide","暂时隐藏","Hide companions")
        }
        commands.addItem(.separator())
        if preview { item("back","退出预览","Quit preview") }
        else { item("back","回到水族馆","Return to aquarium") }
    }

    // Ask the foreground renderer to resolve the destination. Never accept a
    // session ID or a URL from the web view, or launch another copy of DSH.
    private func handoff(_ kind:String) {
        guard taskLink && !preview && !options.hidden,
              let app = NSRunningApplication.runningApplications(withBundleIdentifier:"com.deepseek.dsh").first else { return }
        send(["type":"command","kind":kind])
        app.activate(options:[.activateAllWindows, .activateIgnoringOtherApps])
    }

    @objc private func invoke(_ item:NSMenuItem) {
        guard let id = item.representedObject as? String else { return }
        if id == "review" { handoff(id) }
        else if id == "reset" { dock(reset:true) }
        else if Protocol33.actions.contains(id) { forward(["type":"act","kind":id]) }
        else if preview { previewCommand(id) }
        else if Protocol33.commands.contains(id) { send(["type":"command","kind":id]) }
    }

    private func previewCommand(_ id:String) {
        var state = options
        switch id {
        case "back": quit(); return
        case "show", "hide": state.hidden = id == "hide"
        case "top": state.topmost.toggle()
        case "lock": state.locked.toggle()
        case "pass": state.passthrough.toggle()
        case "small","medium","large": state.size = id == "small" ? 1 : id == "medium" ? 2 : 3
        default: return
        }
        receive(state.message)
    }
}
