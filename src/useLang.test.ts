// Set up globals before imports
Object.defineProperty(global, "window", {
    value: {
        location: {
            href: "http://localhost",
            search: "",
            hash: "",
            host: "localhost",
            hostname: "localhost",
            origin: "http://localhost",
            pathname: "/",
            port: "",
            protocol: "http:",
            ancestorOrigins: {
                length: 0,
                item: () => null,
                contains: () => false
            },
            assign: jest.fn(),
            reload: jest.fn(),
            replace: jest.fn()
        }
    },
    writable: true
});

Object.defineProperty(global, "document", {
    value: {
        documentElement: {
            setAttribute: jest.fn()
        },
        getElementsByTagName: jest.fn(() => [{ appendChild: jest.fn() }]),
        createElement: jest.fn(() => ({
            rel: "",
            hreflang: "",
            href: "",
            appendChild: jest.fn()
        }))
    },
    writable: true
});

Object.defineProperty(global, "navigator", {
    value: {
        language: "en-US"
    },
    writable: true
});

// Mock powerhooks modules (these should be done before importing functions that use them)
jest.mock("powerhooks/useGlobalState", () => ({
    createUseGlobalState: jest.fn(({ initialState }) => {
        const mockCurrent =
            typeof initialState === "function" ? initialState() : initialState;
        return {
            useLang: jest.fn(),
            $lang: {
                current: mockCurrent,
                subscribe: jest.fn()
            }
        };
    })
}));

jest.mock("powerhooks/tools/updateSearchBar", () => ({
    updateSearchBarUrl: jest.fn()
}));

jest.mock("powerhooks/tools/urlSearchParams", () => {
    const getSearchParam = jest.fn(params => {
        const url = params.url || global.window.location.href;
        const paramName = params.name;
        const regex = new RegExp(`[?&]${paramName}=([^&]*)`);
        const match = url.match(regex);

        if (match) {
            return {
                wasPresent: true,
                value: decodeURIComponent(match[1]),
                url_withoutTheParam: url.replace(regex, "").replace(/[?&]$/, "")
            };
        }

        return {
            wasPresent: false,
            value: null,
            url_withoutTheParam: url
        };
    });

    return {
        addOrUpdateSearchParam: jest.fn(params => {
            const { url, name, value } = params;
            const separator = url.includes("?") ? "&" : "?";
            return `${url}${separator}${name}=${value}`;
        }),
        getSearchParam
    };
});

// Now import after setting up globals and mocks
import { createUseLang } from "./useLang";

describe("useLang", () => {
    // Save original window properties
    const originalNavigator = { ...global.navigator };
    const originalWindow = { ...global.window };

    beforeEach(() => {
        // Reset mocks
        jest.clearAllMocks();

        // Restore the original window state
        Object.defineProperty(global, "window", {
            value: {
                ...originalWindow,
                location: {
                    href: "http://localhost",
                    search: "",
                    hash: "",
                    host: "localhost",
                    hostname: "localhost",
                    origin: "http://localhost",
                    pathname: "/",
                    port: "",
                    protocol: "http:",
                    ancestorOrigins: {
                        length: 0,
                        item: () => null,
                        contains: () => false
                    },
                    assign: jest.fn(),
                    reload: jest.fn(),
                    replace: jest.fn()
                }
            },
            writable: true
        });

        // Set up the global context with the current window location
        const GLOBAL_CONTEXT_KEY = "__i18nifty.useLang.globalContext";
        (global.window as any)[GLOBAL_CONTEXT_KEY] = {
            initialLocationHref: global.window.location.href
        };
    });

    afterEach(() => {
        // Restore original values
        Object.defineProperty(global.navigator, "language", {
            value: originalNavigator.language,
            writable: true
        });
    });

    describe("createUseLang", () => {
        it("should create useLang with correct initial state when navigator language matches", () => {
            Object.defineProperty(global.navigator, "language", {
                value: "en-US",
                writable: true
            });

            const languages = ["en", "fr", "de"] as const;
            const { useLang, $lang } = createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            expect(useLang).toBeDefined();
            expect($lang).toBeDefined();
        });

        it("should use fallback language when navigator language does not match any provided languages", () => {
            Object.defineProperty(global.navigator, "language", {
                value: "zh-CN",
                writable: true
            });

            const languages = ["en", "fr", "de"] as const;
            const { $lang } = createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            // Check that the fallback language is used
            expect($lang.current).toBe("en");
        });

        it("should handle ISO 2-letter language approximation correctly", () => {
            Object.defineProperty(global.navigator, "language", {
                value: "fr-FR",
                writable: true
            });

            const languages = ["en", "fr", "de"] as const;
            const { $lang } = createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            expect($lang.current).toBe("fr");
        });

        it("should handle URL language parameter override", () => {
            // Create a fresh module instance to avoid caching issues
            jest.resetModules();

            // Set up a new window with URL parameter before importing
            const originalWindow = global.window;

            Object.defineProperty(global, "window", {
                value: {
                    location: {
                        href: "http://localhost?lang=fr",
                        search: "?lang=fr",
                        hash: "",
                        host: "localhost",
                        hostname: "localhost",
                        origin: "http://localhost",
                        pathname: "/",
                        port: "",
                        protocol: "http:",
                        ancestorOrigins: {
                            length: 0,
                            item: () => null,
                            contains: () => false
                        },
                        assign: jest.fn(),
                        reload: jest.fn(),
                        replace: jest.fn()
                    },
                    document: global.document,
                    navigator: global.navigator
                },
                writable: true
            });

            // Set up the global context with the URL containing the language parameter
            const GLOBAL_CONTEXT_KEY = "__i18nifty.useLang.globalContext";
            (global.window as any)[GLOBAL_CONTEXT_KEY] = {
                initialLocationHref: "http://localhost?lang=fr"
            };

            // Re-import createUseLang after setting up the new window
            const { createUseLang: createUseLangFresh } = require("./useLang");

            const languages = ["en", "fr", "de"] as const;
            const { $lang } = createUseLangFresh({
                languages,
                fallbackEnabledLanguage: "en"
            });

            expect($lang.current).toBe("fr"); // Should use the URL param

            // Restore original window
            Object.defineProperty(global, "window", {
                value: originalWindow,
                writable: true
            });
        });

        it("should not use invalid language from URL", () => {
            // Create a new window object with all required properties and the invalid URL param
            Object.defineProperty(global, "window", {
                value: {
                    location: {
                        href: "http://localhost?lang=invalid",
                        search: "?lang=invalid",
                        hash: "",
                        host: "localhost",
                        hostname: "localhost",
                        origin: "http://localhost",
                        pathname: "/",
                        port: "",
                        protocol: "http:",
                        ancestorOrigins: {
                            length: 0,
                            item: () => null,
                            contains: () => false
                        },
                        assign: jest.fn(),
                        reload: jest.fn(),
                        replace: jest.fn()
                    },
                    document: global.document,
                    navigator: global.navigator
                },
                writable: true
            });

            // Set up the global context with the URL containing the invalid language parameter
            const GLOBAL_CONTEXT_KEY = "__i18nifty.useLang.globalContext";
            (global.window as any)[GLOBAL_CONTEXT_KEY] = {
                initialLocationHref: "http://localhost?lang=invalid"
            };

            Object.defineProperty(global.navigator, "language", {
                value: "en-US",
                writable: true
            });

            const languages = ["en", "fr", "de"] as const;
            const { $lang } = createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            // Should fall back to the default language since URL param is invalid
            expect($lang.current).toBe("en");
        });

        it("should correctly handle exact language matching in getLanguageBestApprox", () => {
            Object.defineProperty(global.navigator, "language", {
                value: "fr",
                writable: true
            });

            const languages = ["en", "fr", "de"] as const;
            const { $lang } = createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            expect($lang.current).toBe("fr");
        });

        it("should handle case insensitive matching", () => {
            Object.defineProperty(global.navigator, "language", {
                value: "FR",
                writable: true
            });

            const languages = ["en", "fr", "de"] as const;
            const { $lang } = createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            expect($lang.current).toBe("fr"); // Should match despite case difference
        });

        it("should correctly initialize when language has been removed", () => {
            // Mock createUseGlobalState to return a $lang with a current value not in languages
            const {
                createUseGlobalState
            } = require("powerhooks/useGlobalState");

            (createUseGlobalState as jest.Mock).mockImplementationOnce(() => {
                return {
                    useLang: jest.fn(),
                    $lang: {
                        current: "es", // Not in the languages list below
                        subscribe: jest.fn()
                    }
                };
            });

            const languages = ["en", "fr", "de"] as const;
            const { $lang } = createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            // Should reset to fallback language since 'es' is not in the languages list
            expect($lang.current).toBe("en");
        });

        it("should handle getLanguageBestApprox function properly", () => {
            // This test is more indirect, but we can test the behavior
            // by verifying that the correct language is selected based on navigator.language

            Object.defineProperty(global.navigator, "language", {
                value: "de-DE",
                writable: true
            });

            const languages = ["en", "fr", "de"] as const;
            const { $lang } = createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            expect($lang.current).toBe("de"); // Should match 'de' based on 'de-DE'
        });

        it("should handle empty languages array", () => {
            Object.defineProperty(global.navigator, "language", {
                value: "en-US",
                writable: true
            });

            const { $lang } = createUseLang({
                languages: [] as const,
                fallbackEnabledLanguage: "en"
            });

            // Should use the fallback language when no languages are provided
            expect($lang.current).toBe("en");
        });

        it("should correctly set the html element attribute", () => {
            // Create a spy to track setAttribute calls
            const mockSetAttribute = jest.fn();
            Object.defineProperty(global.document, "documentElement", {
                value: {
                    setAttribute: mockSetAttribute
                },
                writable: true
            });

            Object.defineProperty(global.navigator, "language", {
                value: "en-US",
                writable: true
            });

            const languages = ["en", "fr", "de"] as const;
            createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            // Should have set the 'lang' attribute on the html element
            expect(mockSetAttribute).toHaveBeenCalledWith("lang", "en");
        });
    });

    describe("getLanguageBestApprox helper function behavior", () => {
        // Test the behavior indirectly by using createUseLang with different navigator languages

        it("should approximate language by exact match", () => {
            Object.defineProperty(global.navigator, "language", {
                value: "fr",
                writable: true
            });

            const languages = ["en", "fr", "de"] as const;
            const { $lang } = createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            expect($lang.current).toBe("fr");
        });

        it("should approximate language by ISO 2-letter code", () => {
            Object.defineProperty(global.navigator, "language", {
                value: "fr-CA", // French as spoken in Canada
                writable: true
            });

            const languages = ["en", "fr", "de"] as const;
            const { $lang } = createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            expect($lang.current).toBe("fr");
        });

        it("should return undefined equivalent when no match is found", () => {
            Object.defineProperty(global.navigator, "language", {
                value: "ja-JP",
                writable: true
            });

            const languages = ["en", "fr", "de"] as const;
            const { $lang } = createUseLang({
                languages,
                fallbackEnabledLanguage: "en"
            });

            expect($lang.current).toBe("en"); // Should use fallback
        });
    });
});
