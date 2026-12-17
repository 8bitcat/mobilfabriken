import Foundation
import Capacitor

// Miljöslingorna i app-skalet (js/core/miljo.js):
//   sokvag()   → { sokvag }   mappen miljo/ i appens rot med snedstreck sist, eller "" om den saknas
@objc(MiljoPlugin)
public class MiljoPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MiljoPlugin"
    public let jsName = "Miljo"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "sokvag", returnType: CAPPluginReturnPromise)
    ]

    @objc func sokvag(_ call: CAPPluginCall) {
        guard let rot = Bundle.main.resourceURL else { call.resolve(["sokvag": ""]); return }
        let mapp = rot.appendingPathComponent("miljo", isDirectory: true)
        var arMapp: ObjCBool = false
        if FileManager.default.fileExists(atPath: mapp.path, isDirectory: &arMapp), arMapp.boolValue {
            call.resolve(["sokvag": mapp.path + "/"])
        } else {
            call.resolve(["sokvag": ""])
        }
    }
}
