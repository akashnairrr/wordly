// How to add a text-to-speech voice for a language, per operating system, for browsers without one.
// Browsers' speechSynthesis uses the device's voices (Chrome and Edge add some online ones), so the fix is in the OS.

export type Platform = "windows" | "mac" | "ios" | "android" | "chromeos" | "linux"
export type Browser = "edge" | "chrome" | "brave" | "firefox" | "safari" | "samsung" | "other"

export const PLATFORM_NAMES: Record<Platform, string> = {
  windows: "Windows",
  mac: "Mac",
  ios: "iPhone and iPad",
  android: "Android",
  chromeos: "Chromebook",
  linux: "Linux",
}

/** The device, from the user agent. iPads that ask for desktop sites say "Macintosh" but have touch. */
export function detectPlatform(ua: string, touchPoints = 0): Platform | null {
  if (/CrOS/.test(ua)) return "chromeos"
  if (/Android/.test(ua)) return "android"
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)) return "ios"
  if (/Windows/.test(ua)) return "windows"
  if (/Macintosh|Mac OS X/.test(ua)) return "mac"
  if (/Linux/.test(ua)) return "linux"
  return null
}

/** The browser, from the user agent; Brave looks like Chrome, so the page passes `isBrave` (navigator.brave). */
export function detectBrowser(ua: string, isBrave = false): Browser {
  if (isBrave) return "brave"
  if (/Edg\//.test(ua)) return "edge"
  if (/SamsungBrowser/.test(ua)) return "samsung"
  if (/Firefox\/|FxiOS/.test(ua)) return "firefox"
  if (/Chrome\/|CriOS/.test(ua)) return "chrome"
  if (/Safari\//.test(ua)) return "safari"
  return "other"
}

/** Steps to add a `language` voice on `platform`, in plain words; the last step always gets the browser to see it. */
export function voiceSteps(platform: Platform, language: string): string[] {
  switch (platform) {
    case "windows":
      return [
        "Open Settings → Time & language → Language & region.",
        `Choose Add a language, pick ${language}, and make sure Text-to-speech is ticked before you install it.`,
        `If no ${language} voice shows up, go to Settings → Time & language → Speech → Manage voices → Add voices and add ${language}.`,
        "Close your browser completely (all windows), open it again and reload Wordly.",
      ]
    case "mac":
      return [
        "Open System Settings → Accessibility → Spoken Content.",
        "Next to System voice, open the menu and choose Manage Voices….",
        `Find ${language}, tick a voice and let it download. “Enhanced” and “Premium” voices sound the most natural.`,
        "Quit your browser (⌘Q), open it again and reload Wordly.",
      ]
    case "ios":
      return [
        "Open Settings → Accessibility → Spoken Content → Voices.",
        `Tap ${language}, pick a voice and download it. “Enhanced” voices sound the most natural.`,
        "Close Safari (swipe it away), open it again and reload Wordly.",
      ]
    case "android":
      return [
        "Open Settings and search for Text-to-speech output (it's under Accessibility, or System → Languages).",
        "Tap the gear next to the preferred engine (usually Speech Services by Google), then Install voice data.",
        `Pick ${language} and download a voice.`,
        "Close your browser, open it again and reload Wordly.",
      ]
    case "chromeos":
      return [
        "Open Settings → Accessibility → Text-to-speech.",
        `Open the voice settings (Text-to-speech voice settings or Speech engines) and add a ${language} voice.`,
        "Close the browser, open it again and reload Wordly.",
      ]
    case "linux":
      return [
        "Install the speech service and a voice set: on Ubuntu or Debian, run sudo apt install speech-dispatcher espeak-ng.",
        `espeak-ng includes ${language}. For more natural voices, add a Piper or RHVoice voice for ${language} through speech-dispatcher.`,
        "Restart your browser and reload Wordly.",
      ]
  }
}

/** A tip for browsers that limit voices, when one helps; null otherwise. */
export function browserTip(browser: Browser, platform: Platform | null): string | null {
  if (browser === "brave" || browser === "firefox")
    return (
      `${browser === "brave" ? "Brave" : "Firefox"} only uses the voices installed on your device. ` +
      "Chrome and Microsoft Edge also come with natural online voices for most languages, " +
      "so opening Wordly in one of them may work straight away."
    )
  if (browser === "chrome" || browser === "edge")
    return "This browser adds natural online voices when it's connected to the internet. If you're online and still see this, add a voice on your device as below."
  if (browser === "other" && platform === "windows")
    return "Microsoft Edge comes with natural online voices for most languages and may work straight away."
  return null
}
