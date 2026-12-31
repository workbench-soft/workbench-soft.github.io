import XCTest

final class PaintPinch: XCTestCase {
    func testZoom() {
        let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        safari.activate()
        XCTAssertTrue(safari.wait(for: .runningForeground, timeout: 10))
        let canvas = safari.webViews.descendants(matching: .any)
            .matching(identifier: "Paint canvas").firstMatch
        guard canvas.waitForExistence(timeout: 10) else {
            print(safari.debugDescription.prefix(5000))
            XCTFail("Safari has no Paint canvas")
            return
        }
        print("Paint pinch frame", canvas.frame)
        canvas.pinch(withScale: 2.5, velocity: 2)
    }
}
