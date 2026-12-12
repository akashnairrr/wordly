import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { browserTip, detectBrowser, detectPlatform, PLATFORM_NAMES, voiceSteps } from "./voice-help"

const UA = {
  windowsChrome:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
  windowsEdge:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0",
  macSafari:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
  iphone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  android:
    "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
  firefoxLinux: "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0",
  chromebook:
    "Mozilla/5.0 (X11; CrOS x86_64 16000.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
}

describe("voice help", () => {
  it("detects the device", () => {
    assert.equal(detectPlatform(UA.windowsChrome), "windows")
    assert.equal(detectPlatform(UA.macSafari), "mac")
    assert.equal(detectPlatform(UA.macSafari, 5), "ios", "an iPad asking for the desktop site")
    assert.equal(detectPlatform(UA.iphone), "ios")
    assert.equal(detectPlatform(UA.android), "android", "not Linux")
    assert.equal(detectPlatform(UA.firefoxLinux), "linux")
    assert.equal(detectPlatform(UA.chromebook), "chromeos", "not Linux")
    assert.equal(detectPlatform("curl/8"), null)
  })

  it("detects the browser, Brave only by its flag", () => {
    assert.equal(detectBrowser(UA.windowsEdge), "edge")
    assert.equal(detectBrowser(UA.windowsChrome), "chrome")
    assert.equal(detectBrowser(UA.windowsChrome, true), "brave")
    assert.equal(detectBrowser(UA.macSafari), "safari")
    assert.equal(detectBrowser(UA.firefoxLinux), "firefox")
  })

  it("gives steps for every device that name the language and end with a reload", () => {
    for (const p of Object.keys(PLATFORM_NAMES) as (keyof typeof PLATFORM_NAMES)[]) {
      const steps = voiceSteps(p, "Spanish")
      assert.ok(steps.length >= 3, p)
      assert.ok(
        steps.some((s) => s.includes("Spanish")),
        p
      )
      assert.match(steps.at(-1)!, /reload Wordly/, p)
    }
  })

  it("suggests Chrome or Edge in browsers that only use device voices", () => {
    assert.match(browserTip("brave", "windows")!, /Edge/)
    assert.match(browserTip("firefox", "linux")!, /Chrome/)
    assert.equal(browserTip("safari", "mac"), null)
  })
})
