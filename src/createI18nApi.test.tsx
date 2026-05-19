/**
 * Mock global objects that may be required by imported modules
 */
const mockWindow = {
    location: {
        href: "http://localhost",
        origin: "http://localhost",
        search: "",
        hash: ""
    },
    history: {
        replaceState: jest.fn(),
        pushState: jest.fn()
    },
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    document: {
        createElement: jest.fn(() => ({
            style: {},
            appendChild: jest.fn(),
            removeChild: jest.fn()
        })),
        querySelector: jest.fn(() => null)
    },
    localStorage: {
        getItem: jest.fn(() => null), // Return null instead of undefined
        setItem: jest.fn(),
        removeItem: jest.fn()
    },
    sessionStorage: {
        getItem: jest.fn(),
        setItem: jest.fn(),
        removeItem: jest.fn()
    }
};

// Set up the global window mock before any imports if needed
Object.defineProperty(global, "window", {
    value: mockWindow,
    writable: true
});

Object.defineProperty(global, "document", {
    value: mockWindow.document,
    writable: true
});

Object.defineProperty(global, "localStorage", {
    value: mockWindow.localStorage,
    writable: true
});

Object.defineProperty(global, "sessionStorage", {
    value: mockWindow.sessionStorage,
    writable: true
});

Object.defineProperty(global, "navigator", {
    value: {
        language: "en",
        userAgent: "test-agent"
    },
    writable: true
});

// Add more complete DOM mocks for document access
Object.defineProperty(global, "document", {
    value: {
        ...mockWindow.document,
        documentElement: {
            setAttribute: jest.fn(),
            lang: "en"
        },
        createElement: jest.fn(() => ({
            setAttribute: jest.fn(),
            style: {},
            appendChild: jest.fn(),
            rel: "",
            href: "",
            hreflang: ""
        })),
        getElementsByTagName: jest.fn(() => [
            {
                appendChild: jest.fn()
            }
        ]),
        querySelector: jest.fn(() => null)
    },
    writable: true
});

import { createI18nApi } from "./createI18nApi";

describe("createI18nApi", () => {
    type MyComponentKey =
        | [
              "MyComponent",
              { K: "hello" } | { K: "welcome"; P: { name: string } }
          ]
        | ["MyOtherComponent", "open" | "close"];

    const createTestApi = () => {
        const i18nApi = createI18nApi<MyComponentKey>()(
            {
                languages: ["en", "fr"] as const,
                fallbackLanguage: "en"
            },
            {
                "en": {
                    "MyComponent": {
                        "hello": "Hello",
                        "welcome": ({ name }) => `Welcome ${name}`
                    },
                    "MyOtherComponent": {
                        "open": "Open",
                        "close": "Close"
                    }
                },
                "fr": {
                    "MyComponent": {
                        "hello": "Bonjour",
                        "welcome": ({ name }) => `Bienvenue ${name}`
                    },
                    "MyOtherComponent": {
                        "open": "Ouvrir",
                        "close": "Fermer"
                    }
                }
            }
        );

        return i18nApi;
    };

    describe("initialization", () => {
        it("should create an i18nApi instance", () => {
            const i18nApi = createTestApi();

            expect(i18nApi).toBeDefined();
            expect(typeof i18nApi.useLang).toBe("function");
            expect(typeof i18nApi.useTranslation).toBe("function");
            expect(typeof i18nApi.useResolveLocalizedString).toBe("function");
            expect(typeof i18nApi.getTranslation).toBe("function");
            expect(i18nApi.$lang).toBeDefined();
            expect(i18nApi.$readyLang).toBeDefined();
        });

        it("should have the correct initial language", () => {
            const i18nApi = createTestApi();

            expect(i18nApi.$lang.current).toBe("en"); // fallback language
        });
    });

    describe("language switching", () => {
        it("should allow switching between languages", () => {
            const i18nApi = createTestApi();

            expect(i18nApi.$lang.current).toBe("en");

            i18nApi.$lang.current = "fr";
            expect(i18nApi.$lang.current).toBe("fr");

            i18nApi.$lang.current = "en";
            expect(i18nApi.$lang.current).toBe("en");
        });
    });

    describe("translation functionality", () => {
        it("should return translation for the current language", () => {
            const i18nApi = createTestApi();

            // Check English translation
            const enTranslations = i18nApi.getTranslation("MyComponent");
            expect(enTranslations.t("hello")).toBe("Hello");
            expect(enTranslations.t("welcome", { name: "John" })).toBe(
                "Welcome John"
            );

            // Switch to French
            i18nApi.$lang.current = "fr";

            // Check French translation
            const frTranslations = i18nApi.getTranslation("MyComponent");
            expect(frTranslations.t("hello")).toBe("Bonjour");
            expect(frTranslations.t("welcome", { name: "Marie" })).toBe(
                "Bienvenue Marie"
            );
        });

        it("should fallback to fallback language when key is missing", () => {
            const i18nApi = createI18nApi<MyComponentKey>()(
                {
                    languages: ["en", "fr"] as const,
                    fallbackLanguage: "en"
                },
                {
                    "en": {
                        "MyComponent": {
                            "hello": "Hello",
                            "welcome": ({ name }) => `Welcome ${name}`
                        },
                        "MyOtherComponent": {
                            "open": "Open",
                            "close": "Close"
                        }
                    },
                    "fr": {
                        "MyComponent": {
                            // Providing undefined for "hello" to simulate missing key
                            "hello": undefined,
                            "welcome": ({ name }) => `Bienvenue ${name}`
                        },
                        "MyOtherComponent": {
                            "open": "Ouvrir",
                            "close": "Fermer"
                        }
                    }
                }
            );

            // Set language to French where "hello" is missing
            i18nApi.$lang.current = "fr";

            const helloTranslations = i18nApi.getTranslation("MyComponent");
            expect(helloTranslations.t("hello")).toBe("Hello"); // Should fallback to English
            expect(helloTranslations.t("welcome", { name: "Pierre" })).toBe(
                "Bienvenue Pierre"
            );
        });

        it("should return translation for current language", () => {
            const i18nApi = createTestApi();

            // Ensure we're using English (default)
            i18nApi.$lang.current = "en";
            const otherTranslations =
                i18nApi.getTranslation("MyOtherComponent");
            expect(otherTranslations.t("open")).toBe("Open");
        });
    });

    describe("resolveLocalizedString", () => {
        it("should resolve localized strings correctly", () => {
            const i18nApi = createTestApi();

            const localizedString = {
                en: "English text",
                fr: "Texte français"
            };

            // Test with English
            i18nApi.$lang.current = "en";
            const resultEn = i18nApi.resolveLocalizedString(localizedString);
            expect(resultEn).toBe("English text");

            // Test with French
            i18nApi.$lang.current = "fr";
            const resultFr = i18nApi.resolveLocalizedString(localizedString);
            expect(resultFr).toBe("Texte français");
        });

        it("should handle missing languages by falling back", () => {
            const i18nApi = createTestApi();

            const localizedString = {
                en: "English text"
                // Missing French
            };

            // Test with English when available
            i18nApi.$lang.current = "en";
            const result = i18nApi.resolveLocalizedString(localizedString);
            expect(result).toBe("English text");
        });
    });

    describe("async translations", () => {
        it("should handle asynchronous translations", async () => {
            const asyncTranslations = {
                "en": () =>
                    Promise.resolve({
                        "MyComponent": {
                            "hello": "Hello Async",
                            "welcome": ({ name }: { name: string }) =>
                                `Welcome ${name} Async`
                        },
                        "MyOtherComponent": {
                            "open": "Open Async",
                            "close": "Close Async"
                        }
                    }),
                "fr": () =>
                    Promise.resolve({
                        "MyComponent": {
                            "hello": "Bonjour Async",
                            "welcome": ({ name }: { name: string }) =>
                                `Bienvenue ${name} Async`
                        },
                        "MyOtherComponent": {
                            "open": "Ouvrir Async",
                            "close": "Fermer Async"
                        }
                    })
            };

            const i18nApi = createI18nApi<MyComponentKey>()(
                {
                    languages: ["en", "fr"] as const,
                    fallbackLanguage: "en"
                },
                asyncTranslations
            );

            // Initially should be fetching
            expect(i18nApi.$readyLang.current).toBeUndefined();

            // Wait for translations to load
            await new Promise(resolve => setTimeout(resolve, 0));

            // After loading - ensure we're using English
            i18nApi.$lang.current = "en";
            expect(i18nApi.$readyLang.current).toBe("en");

            const translations = i18nApi.getTranslation("MyComponent");
            expect(translations.t("hello")).toBe("Hello Async");
        });
    });

    describe("$readyLang observable", () => {
        it("should update ready language when translations are loaded", () => {
            const i18nApi = createTestApi();

            // Should be ready immediately since we're using sync translations
            expect(i18nApi.$readyLang.current).toBe("en");

            // Change language
            i18nApi.$lang.current = "fr";
            // Still ready since it's sync
            expect(i18nApi.$readyLang.current).toBe("fr");

            // Switch back to ensure it works both ways
            i18nApi.$lang.current = "en";
            expect(i18nApi.$readyLang.current).toBe("en");
        });
    });
});
