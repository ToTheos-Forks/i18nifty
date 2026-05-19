import { declareComponentKeys } from "./declareComponentKeys";

describe("declareComponentKeys", () => {
    it("should return a function that can be called with wrapped component name", () => {
        const componentKeys = declareComponentKeys<"myKey">();

        const wrappedComponent = { MyComponent: () => {} };
        const result = componentKeys(wrappedComponent);

        expect(result).toEqual({ i18n: null });
    });

    it("should return a function that can be called with component name directly", () => {
        const componentKeys = declareComponentKeys<"anotherKey">();
        const result = componentKeys("DirectComponent");

        expect(result).toEqual({ i18n: null });
    });

    it("should handle string literal types as keys", () => {
        const componentKeys = declareComponentKeys<"key1" | "key2">();
        const result = componentKeys("TestComponent");

        expect(result.i18n).toBeNull();
    });

    it("should handle object types as keys", () => {
        type CustomKey = { K: string };
        const componentKeys = declareComponentKeys<CustomKey>();
        const result = componentKeys("ObjectKeyComponent");

        expect(result).toEqual({ i18n: null });
    });

    it("should handle component name as record with function values", () => {
        const componentKeys = declareComponentKeys<"someKey">();

        const testFunction = () => {};
        const wrappedComponent = { TestComponent: testFunction };
        const result = componentKeys(wrappedComponent);

        expect(result).toEqual({ i18n: null });
    });

    it("should maintain type safety", () => {
        const componentKeys = declareComponentKeys<"validKey">();
        const result = componentKeys("TypedComponent");

        expect(result.i18n).toBeNull();
    });

    it("should work with complex component names", () => {
        const componentKeys = declareComponentKeys<"complexKey">();

        const complexComponentName = "Complex-Component_Name.with-dots";
        const result = componentKeys(complexComponentName);

        expect(result).toEqual({ i18n: null });
    });

    it("should work with different key types", () => {
        const stringKeyResult =
            declareComponentKeys<"stringKey">()("Component");
        expect(stringKeyResult).toEqual({ i18n: null });

        const unionKeyResult = declareComponentKeys<"a" | "b" | "c">()(
            "UnionComponent"
        );
        expect(unionKeyResult.i18n).toBeNull();
    });
});
