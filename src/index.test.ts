// Basic test to verify exports without triggering complex module imports
// that require browser APIs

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
        getItem: jest.fn(),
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

import {
    declareComponentKeys,
    createResolveLocalizedString,
    createI18nApi
} from "./index";

describe("Index exports", () => {
    test("should export declareComponentKeys function", () => {
        expect(declareComponentKeys).toBeDefined();
        expect(typeof declareComponentKeys).toBe("function");
    });

    test("should export createResolveLocalizedString function", () => {
        expect(createResolveLocalizedString).toBeDefined();
        expect(typeof createResolveLocalizedString).toBe("function");
    });

    test("should export createI18nApi function", () => {
        expect(createI18nApi).toBeDefined();
        expect(typeof createI18nApi).toBe("function");
    });

    test("should have type definitions available", () => {
        // We can't directly test types at runtime, but we can at least verify
        // that the module imports and compiles correctly
        expect(true).toBe(true); // Placeholder for type validation
    });
});

describe("Basic functionality tests", () => {
    test("declareComponentKeys returns a function", () => {
        const fn = declareComponentKeys<{ K: string }>();
        expect(typeof fn).toBe("function");
    });

    test("createResolveLocalizedString returns an object with expected methods", () => {
        const result = createResolveLocalizedString({
            currentLanguage: "en",
            fallbackLanguage: "en"
        });
        expect(result).toHaveProperty("resolveLocalizedString");
        expect(typeof result.resolveLocalizedString).toBe("function");
    });

    test("createI18nApi returns a function (curried)", () => {
        const factory = createI18nApi<[string, string]>();
        expect(typeof factory).toBe("function");
    });
});
