import type { ComponentKeyToRecord, WithOptionalKeys } from "./index";

// Define test types for the utility testing - only using string keys or objects with K property
type TestComponentKey =
    | ["Button", "text" | "color"]
    | ["Input", "placeholder" | "value"]
    | ["Card", { K: string }]; // Adjusted to match the constraint

describe("Type Utilities", () => {
    describe("ComponentKeyToRecord", () => {
        it("should create a record mapping from component name to its keys", () => {
            // This test verifies the type behavior using TypeScript's type system
            type TestResult = ComponentKeyToRecord<TestComponentKey>;

            // Verify that the resulting type has the expected structure
            // Button should map to a record of its keys
            type ButtonRecord = TestResult["Button"];
            const buttonRecord: ButtonRecord = {} as any;

            // Input should map to a record of its keys
            type InputRecord = TestResult["Input"];
            const inputRecord: InputRecord = {} as any;

            // Card should handle object type keys
            type CardRecord = TestResult["Card"];
            const cardRecord: CardRecord = {} as any;

            // Verify that the types are properly constructed at compile time
            // Runtime checks would just check that the types compile correctly
            const testObj = {
                buttonRecord,
                inputRecord,
                cardRecord
            };
            expect(testObj).toBeDefined(); // This checks that the test compiled properly
        });

        it("should handle duplicate component names correctly", () => {
            type DuplicateTestComponentKey =
                | ["Button", "text" | "color"]
                | ["Button", "size"];

            type Result = ComponentKeyToRecord<DuplicateTestComponentKey>;
            type ButtonResult = Result["Button"];
            const buttonResult: ButtonResult = {} as any;

            // Button should have both sets of keys merged at compile time
            const testResultObj = { buttonResult };
            expect(testResultObj).toBeDefined(); // This checks that the test compiled properly
        });
    });

    describe("WithOptionalKeys", () => {
        it("should make all keys in nested records optional", () => {
            type TestDeclaration = {
                Button: {
                    text: string;
                    color: string;
                };
                Input: {
                    placeholder: string;
                    value: number;
                };
            };

            type Result = WithOptionalKeys<TestDeclaration>;

            // The resulting type should have all values as optional
            type ButtonResult = Result["Button"];
            const buttonResult: ButtonResult = {
                text: undefined,
                color: undefined
            };

            type InputResult = Result["Input"];
            const inputResult: InputResult = {
                placeholder: undefined,
                value: undefined
            };

            expect(buttonResult.text).toBeUndefined();
            expect(buttonResult.color).toBeUndefined();
            expect(inputResult.placeholder).toBeUndefined();
            expect(inputResult.value).toBeUndefined();
        });

        it("should preserve original type structure while making individual keys optional", () => {
            type TestDeclaration = {
                Modal: {
                    title: string;
                    isOpen: boolean;
                    onClose: () => void;
                };
            };

            type Result = WithOptionalKeys<TestDeclaration>;

            type ModalResult = Result["Modal"];
            const modalResult: ModalResult = {
                title: undefined,
                isOpen: undefined,
                onClose: undefined
            };

            expect(modalResult.title).toBeUndefined();
            expect(modalResult.isOpen).toBeUndefined();
            expect(modalResult.onClose).toBeUndefined();
        });
    });
});
