import CoreGraphics
import Foundation

typealias Message = [String:Any]

struct Options {
    var size = 2
    var locked = false
    var passthrough = false
    var topmost = true
    var hidden = false
    var english = false

    init(_ msg: Message = [:]) {
        if let value = msg["size"] as? Int, (1...3).contains(value) { size = value }
        locked = msg["locked"] as? Bool ?? false
        passthrough = msg["passthrough"] as? Bool ?? false
        topmost = msg["topmost"] as? Bool ?? true
        hidden = msg["hidden"] as? Bool ?? false
        english = msg["english"] as? Bool ?? false
    }

    var message: Message {
        ["type":"config", "size":size, "locked":locked, "passthrough":passthrough,
         "topmost":topmost, "hidden":hidden, "english":english]
    }

    var dimensions: CGSize {
        switch size {
        case 1: return CGSize(width:320,height:227)
        case 3: return CGSize(width:500,height:355)
        default: return CGSize(width:400,height:284)
        }
    }

    // Use the entire usable display, including negative origins on a second screen.
    func place(inside screen: CGRect, near proposed: CGPoint? = nil, snap: Bool = false) -> CGRect {
        let safe = screen.insetBy(dx: min(8, screen.width / 10), dy: min(6, screen.height / 10))
        let width = min(dimensions.width, safe.width), height = min(dimensions.height, safe.height)
        let right = safe.maxX - width, top = safe.maxY - height
        var x = min(right, max(safe.minX, proposed?.x ?? right))
        var y = min(top, max(safe.minY, proposed?.y ?? safe.minY))
        // A short magnet zone keeps a deliberate mid-screen drop under the pointer.
        if snap {
            if min(x - safe.minX, right - x) < 64 { x = x + width/2 < safe.midX ? safe.minX : right }
            if min(y - safe.minY, top - y) < 42 { y = y + height/2 < safe.midY ? safe.minY : top }
        }
        return CGRect(x:x.rounded(), y:y.rounded(), width:width, height:height)
    }
}

enum Protocol33 {
    static let actions = ["wave", "cuddle", "play"]
    static let commands = ["review", "handoff", "snooze", "mute", "back", "hide", "show", "pass", "lock", "top", "small", "medium", "large"]
    static let observations = ["held", "follow", "play", "react"]

    // Rebuild outbound messages instead of echoing anything supplied by the renderer.
    static func outbound(_ message: Message) -> [String:String]? {
        guard let type = message["type"] as? String, let kind = message["kind"] as? String else { return nil }
        switch type {
        case "command" where commands.contains(kind), "life" where observations.contains(kind):
            return ["type":type, "kind":kind]
        default: return nil
        }
    }

    static func hotAreas(_ message: Message, viewport: CGRect) -> [CGRect] {
        guard let values = message["rects"] as? [[NSNumber]], values.count <= 32 else { return [] }
        return values.compactMap { v in
            guard v.count == 4, v.allSatisfy({$0.doubleValue.isFinite && abs($0.doubleValue) < 8192}),
                  v[2].doubleValue > 0, v[3].doubleValue > 0 else { return nil }
            let r = CGRect(x:v[0].doubleValue, y:v[1].doubleValue, width:v[2].doubleValue,
                           height:v[3].doubleValue).intersection(viewport)
            return r.isEmpty ? nil : r
        }
    }
}
