import XCTest

final class PaintPinch: XCTestCase {
    func testZoom() {
        let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        safari.activate()
        let images = safari.webViews.images
        func waitForCanvas(_ prefix: String) -> XCUIElement? {
            let image = images.matching(NSPredicate(format: "label BEGINSWITH %@", prefix)).firstMatch
            guard image.waitForExistence(timeout: 15) else {
                print(images.allElementsBoundByIndex.map { $0.label })
                print(safari.debugDescription.prefix(3000))
                XCTFail("Missing canvas state: \(prefix)")
                return nil
            }
            return image
        }

        guard let start = waitForCanvas("Paint tap ready") else { return }
        start.tap()
        guard let canvas = waitForCanvas("Paint pinch ready") else { return }
        print("Paint pinch frame", canvas.frame)
        canvas.pinch(withScale: 2.5, velocity: 2)
        guard let result = waitForCanvas("Paint zoom passed") else { return }
        print(result.label)
    }
}
