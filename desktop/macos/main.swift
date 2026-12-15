import AppKit

// Newline-delimited messages only. A disappearing parent also ends a blocked read.
private func readHost(_ controller: Companion) {
    DispatchQueue.global(qos:.utility).async {
        var line = Data()
        var bytes = [UInt8](repeating:0,count:4096)
        while true {
            let n = bytes.withUnsafeMutableBytes { Darwin.read(STDIN_FILENO,$0.baseAddress,$0.count) }
            if n < 0 && errno == EINTR { continue }
            guard n > 0 else { break }
            for b in bytes.prefix(n) {
                if b == 10 {
                    if let message = (try? JSONSerialization.jsonObject(with:line)) as? Message {
                        DispatchQueue.main.async { controller.receive(message) }
                    }
                    line.removeAll(keepingCapacity:true)
                } else if line.count < 16384 {
                    line.append(b)
                } else {
                    DispatchQueue.main.async { controller.quit() }
                    return
                }
            }
        }
        DispatchQueue.main.async { controller.quit() }
    }
}

signal(SIGPIPE,SIG_IGN)
let preview = CommandLine.arguments.contains("--preview")
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let controller = Companion(preview:preview)
app.delegate = controller
if !preview { readHost(controller) }
app.run()
