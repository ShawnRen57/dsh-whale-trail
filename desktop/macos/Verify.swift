import CoreGraphics
import Foundation

@main
enum Verify {
    static func main() {
        let screen = CGRect(x:-1920,y:-100,width:1920,height:1000)
        let medium = Options()
        precondition(medium.place(inside:screen) == CGRect(x:-408,y:-94,width:400,height:284))
        for n in 1...3 {
            let options = Options(["size":n, "hidden":true])
            precondition(Options(options.message).size == n && Options(options.message).hidden)
            for p in [CGPoint(x:30,y:-930), CGPoint(x:-9100,y:5000), CGPoint(x:-1512,y:210)] {
                let f = options.place(inside:screen, near:p, snap:true)
                precondition(screen.contains(f) && f.size == options.dimensions)
            }
        }
        precondition(Options(["size":999]).size == 2)
        precondition(medium.place(inside:screen, near:CGPoint(x:-1901,y:230), snap:true).minX == -1912)
        let hits = Protocol33.hotAreas(["rects":[[1,1,80,100], [70,20,9,-10], [], [95,40,14,10]]], viewport:CGRect(x:0,y:0,width:100,height:100))
        precondition(hits.count == 2 && hits[1].maxX == 100)
        precondition(Protocol33.outbound(["type":"life","kind":"gift"]) == nil)
        precondition(Protocol33.outbound(["type":"command","kind":"hide","unused":"text"]) == ["type":"command","kind":"hide"])
        precondition(Protocol33.outbound(["type":"command","kind":"react"]) == nil)
        print("Desktop geometry, options and IPC checks passed")
    }
}
