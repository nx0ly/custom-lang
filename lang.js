/*
 TOKENS: 
 ASSIGNMENT, DECLARATION, INTEGER, STRING, VARIABLE
 */


class Tokens {
    static ASSIGNMENT = "ASSIGNMENT_TOKEN";
    static DECLARATION = "DECLARATION_TOKEN";
    static INTEGER = "INTEGER_TOKEN";
    static STRING = "STRING_TOKEN";
    static VARIABLE = "VARIABLE_TOKEN";
    static STRING_OPEN_QUOTE = "STRING_OPEN_QUOTE_TOKEN";
    static STRING_CLOSE_QUOTE = "STRING_CLOSE_QUOTE_TOKEN";
    static STRING_CONTENT = "STRING_CONTENT_TOKEN";

    static PRINT_KEYWORD = "PRINT_KEYWORD_TOKEN";
    static WAIT_KEYWORD = "WAIT_KEYWORD_TOKEN";

    static EXPRESSION_START = "EXPRESSION_START_TOKEN";
    static EXPRESSION_END = "EXPRESSION_END_TOKEN";

    static ADDITION_OPERATOR = "ADDITION_OPERATOR_TOKEN";
    static SUBTRACTION_OPERATOR = "SUBTRACTION_OPERATOR_TOKEN";
    static MULTIPLICATION_OPERATOR = "MULTIPLICATION_OPERATOR_TOKEN";
    static DIVISION_OPERATOR = "DIVISION_OPERATOR_TOKEN";

    static IF_EXPR = "IF_EXPR_TOKEN";
    static EQUALS_KEYWORD = "EQUALS_KEYWORD_TOKEN";
    static TAG_SCOPE_START_KEYWORD = "TAG_SCOPE_START_KEYWORD_TOKEN";
    static TAG_SCOPE_END_KEYWORD = "TAG_SCOPE_END_KEYWORD_TOKEN";
    static NOT_KEYWORD = "NOT_KEYWORD_TOKEN";


    // if [6 + 7] not not not equals 13 <

    // >
}

class Equality {
    constructor(isEquals, right, left) {
        this.isEquals = isEquals;
        this.right = right;
        this.left = left;
    }

    toString() {
        return `${this.left} ${this.isEquals ? "==" : "!="} ${this.right}`;
    }
}

class BinaryExpression {
    constructor(operator, right, left) {
        this.operator = operator;
        this.right = right;
        this.left = left;
    }

    getOperator() {
        switch (this.operator) {
            case Tokens.ADDITION_OPERATOR:
                return "+";

            case Tokens.SUBTRACTION_OPERATOR:
                return "-";

            case Tokens.MULTIPLICATION_OPERATOR:
                return "*";

            case Tokens.DIVISION_OPERATOR:
                return "/";
        }
    }

    toString() {
        return `(${this.left} ${this.getOperator()} ${this.right})`;
    }
}

class VariableinalToken {
    constructor(name, value) {
        this.name = name;
        this.value = value;
    }
}

// TODO: LATER!
class Parser {
    constructor(tokens) {
        this.tokens = tokens;
        this.current = 0;

        this.variables = {};
        this.scopes = [];
        this.currentScopeIndex = 0;
    }

    getScopeLabel() {
        this.currentScopeIndex++;
        return `scope_${this.currentScopeIndex}`;
    }

    peek() {
        return this.tokens[this.current];
    }

    consume(expectedType) {
        let token = this.peek();

        if (!token || token.type !== expectedType) {
            throw new Error(
                `Expected ${expectedType}, got ${token?.type ?? "end of input"}`
            );
        }

        this.current++;
        return token;
    }

    match(...types) {
        return types.includes(this.peek()?.type);
    }

    parse() {
        let res = [];
        let curr = this.peek();

        while (curr) {
            const scopeDepthBefore = this.scopes.length;

            let result = this.parseStatement();

            if (result === undefined) {
                curr = this.peek();
                continue;
            }

            if (scopeDepthBefore > 0) {
                this.scopes[this.scopes.length - 1].body.push(result);
            } else {
                res.push(result);
            }

            curr = this.peek();
        }

        return res;
    }

    parseStatement() {
        switch (this.peek().type) {
            case Tokens.PRINT_KEYWORD:
                return this.parsePrint();

            case Tokens.DECLARATION:
                return this.parseDeclaration();

            case Tokens.IF_EXPR:
                return this.parseCondition();

            case Tokens.TAG_SCOPE_END_KEYWORD:
                this.consume(Tokens.TAG_SCOPE_END_KEYWORD);
                this.scopes.pop();
                break;

            default:
                throw new Error(`Error! Invalid token: ${this.peek().type} = "${this.peek().value}"`);
        }
    }

    parseCondition() {
        let if_keyword = this.consume(Tokens.IF_EXPR);

        let LHSValue = null;
        // Handle LHS
        if (this.match(Tokens.EXPRESSION_START)) {
            LHSValue = this.parseExpression();
        } else if (this.match(Tokens.STRING_OPEN_QUOTE)) {
            let startString = this.consume(Tokens.STRING_OPEN_QUOTE);

            while (this.match(Tokens.STRING_CONTENT)) {
                LHSValue ??= "";
                LHSValue += this.consume(Tokens.STRING_CONTENT).value + (this.match(Tokens.STRING_CLOSE_QUOTE) ? "" : " ");
            }

            let endString = this.consume(Tokens.STRING_CLOSE_QUOTE);
        } else if (this.match(Tokens.VARIABLE)) {
            let variableValue = this.variables[this.consume(Tokens.VARIABLE).value];
            LHSValue = variableValue;
        } else if (this.match(Tokens.INTEGER)) {
            LHSValue = this.consume(Tokens.INTEGER).value;
        } else throw new Error("Invalid LHS on condition!");

        let isTrue = true;
        if (this.match(Tokens.NOT_KEYWORD)) {
            let notKeyword = this.consume(Tokens.NOT_KEYWORD);
            isTrue = false;
            let eq = this.consume(Tokens.EQUALS_KEYWORD);
        } else {
            if (this.match(Tokens.EQUALS_KEYWORD)) {
                this.consume(Tokens.EQUALS_KEYWORD);
            } else {
                throw new Error("Invalid syntax dummy");
            }
        }

        let RHSValue = null;
        // Handle RHS
        if (this.match(Tokens.EXPRESSION_START)) {
            RHSValue = this.parseExpression();
        } else if (this.match(Tokens.STRING_OPEN_QUOTE)) {
            let startString = this.consume(Tokens.STRING_OPEN_QUOTE);

            while (this.match(Tokens.STRING_CONTENT)) {
                RHSValue ??= "";
                RHSValue += this.consume(Tokens.STRING_CONTENT).value + (this.match(Tokens.STRING_CLOSE_QUOTE) ? "" : " ");
            }

            let endString = this.consume(Tokens.STRING_CLOSE_QUOTE);
        } else if (this.match(Tokens.VARIABLE)) {
            let variableValue = this.variables[this.consume(Tokens.VARIABLE).value];
            RHSValue = variableValue;
        } else if (this.match(Tokens.INTEGER)) {
            RHSValue = this.consume(Tokens.INTEGER).value;
        } else throw new Error("Invalid LHS on condition!");

        // Scopes time!!!
        let scope;
        if (this.match(Tokens.TAG_SCOPE_START_KEYWORD)) {
            let a = this.consume(Tokens.TAG_SCOPE_START_KEYWORD)

            let scope_label = this.getScopeLabel();
            scope = { label: scope_label, body: [] };

            this.scopes.push(scope);
        } else throw new Error("Invalid condition syntax.");

        return {
            type: "Condition",
            LHS: LHSValue,
            RHS: RHSValue,
            equality: isTrue,
            body: scope,
        }
    }

    parsePrint() {
        let keyword = this.consume(Tokens.PRINT_KEYWORD);
        let value = null;

        if (this.match(Tokens.EXPRESSION_START)) {

        } else if (this.match(Tokens.STRING_OPEN_QUOTE)) {
            let startString = this.consume(Tokens.STRING_OPEN_QUOTE);

            while (this.match(Tokens.STRING_CONTENT)) {
                value ??= "";
                value += this.consume(Tokens.STRING_CONTENT).value + (this.match(Tokens.STRING_CLOSE_QUOTE) ? "" : " ");
            }

            let endString = this.consume(Tokens.STRING_CLOSE_QUOTE);
        } else if (this.match(Tokens.INTEGER)) {
            value = this.consume(Tokens.INTEGER).value
        } else if (this.match(Tokens.EXPRESSION_START)) {

        } else {
            if (this.match(Tokens.VARIABLE)) {
                let variableValue = this.variables[this.consume(Tokens.VARIABLE).value];
                value = variableValue;
            }
        }

        return {
            type: "PrintExpr",
            value,
        }
    }

    parseDeclaration() {
        let declarationToken = this.consume(Tokens.DECLARATION);
        let variableToken = this.consume(Tokens.VARIABLE);
        let assignToken = this.consume(Tokens.ASSIGNMENT);

        let value = null;

        if (this.match(Tokens.STRING_OPEN_QUOTE)) {
            let startString = this.consume(Tokens.STRING_OPEN_QUOTE);
            value ??= "";
            value += "\"";

            while (this.match(Tokens.STRING_CONTENT)) {
                value += this.consume(Tokens.STRING_CONTENT).value + (this.match(Tokens.STRING_CLOSE_QUOTE) ? "" : " ");
            }

            let endString = this.consume(Tokens.STRING_CLOSE_QUOTE);
            value += "\"";

        } else if (this.match(Tokens.INTEGER)) {
            value = this.consume(Tokens.INTEGER).value;
        } else if (this.match(Tokens.EXPRESSION_START)) {
            value = this.parseExpression();
        }

        let variable = {
            type: "Variable",
            name: variableToken.value,
            value,
        };
        this.variables[variableToken.value] = value;
        return variable;
    }

    parseExpression() {
        let exprToken = this.consume(Tokens.EXPRESSION_START);

        if (this.match(Tokens.EXPRESSION_END)) {
            throw new Error("Empty Expression not allowed!");
        }

        let left;
        if (this.match(Tokens.EXPRESSION_START)) {
            left = this.parseExpression();
        } else if (this.match(Tokens.INTEGER)) {
            left = this.consume(Tokens.INTEGER).value;
        } else if (this.match(Tokens.VARIABLE)) {
            left = this.consume(Tokens.VARIABLE).value;
        } else {
            throw new Error("Invalid LHS!");
        }

        let operator = this.consume(this.peek().type);

        let right;
        if (this.match(Tokens.EXPRESSION_START)) {
            right = this.parseExpression();
        } else if (this.match(Tokens.INTEGER)) {
            right = this.consume(Tokens.INTEGER).value;
        } else if (this.match(Tokens.VARIABLE)) {
            right = this.consume(Tokens.VARIABLE).value;
        } else {
            throw new Error("Invalid RHS!");
        }

        this.consume(Tokens.EXPRESSION_END);

        return new BinaryExpression(operator.type, right, left);
    }
}

class Lexer {
    constructor(input) {
        this.input = input;
    }

    parse() {
        let cache = "";
        let caches = [];
        let stringQuoteOpen = false;

        let inputArray = this.input.split("");

        for (let i = 0; i < inputArray.length; i++) {
            let char = this.input[i];

            if (char == "<") {
                if (cache) caches.push({ type: this.assignToken(cache), value: cache });

                caches.push({ type: Tokens.TAG_SCOPE_START_KEYWORD, value: char });
            } else if (char == ">") {
                if (cache) caches.push({ type: this.assignToken(cache), value: cache });
                cache = "";
                caches.push({ type: Tokens.TAG_SCOPE_END_KEYWORD, value: char });
            } else if (char == "(") {
                stringQuoteOpen = true;
                caches.push({ type: Tokens.STRING_OPEN_QUOTE, value: char });
            } else if (char == ")") {
                stringQuoteOpen = false;

                if (inputArray[i - 1])
                    caches.push({ type: Tokens.STRING_CONTENT, value: cache });

                caches.push({ type: Tokens.STRING_CLOSE_QUOTE, value: char });

                cache = "";
            } else if (char == "[") {
                if (cache) caches.push({ type: this.assignToken(cache), value: cache });
                cache = "";
                caches.push({ type: Tokens.EXPRESSION_START, value: char });

            } else if (char == "]") {
                if (cache) caches.push({ type: this.assignToken(cache), value: cache });
                cache = "";
                caches.push({ type: Tokens.EXPRESSION_END, value: char });
            } else if (char == " " || char == "\n" || char == "\t" || i + 1 == inputArray.length) {
                if (!cache) continue;

                let token;
                let lastToken = caches[caches.length - 1];

                if (!lastToken) {
                    token = this.assignToken(cache);
                } else {
                    if (stringQuoteOpen) {
                        token = Tokens.STRING_CONTENT;
                    } else {
                        switch (lastToken.type) {
                            case Tokens.DECLARATION:
                                token = Tokens.VARIABLE;
                                break;

                            default:
                                token = this.assignToken(cache);
                                break;
                        }
                    }
                }

                caches.push({ type: token, value: cache });
                cache = "";
            } else {
                cache = cache + char;
            }
        }

        return caches;
    }

    assignToken(string) {
        let token;

        let parsed = Number.parseInt(string);
        if (!isNaN(parsed)) {
            token = Tokens.INTEGER;
        } else {
            switch (string) {
                case "declare":
                    token = Tokens.DECLARATION;
                    break;

                case "assuming":
                    token = Tokens.IF_EXPR;
                    break;

                case "equals":
                    token = Tokens.EQUALS_KEYWORD;
                    break;

                case "not":
                    token = Tokens.NOT_KEYWORD;
                    break;

                case "log":
                    token = Tokens.PRINT_KEYWORD;
                    break;

                case "as":
                    token = Tokens.ASSIGNMENT;
                    break;

                case "(":
                    token = Tokens.STRING_OPEN_QUOTE;
                    break;

                case ")":
                    token = Tokens.STRING_CLOSE_QUOTE;
                    break;

                case "[":
                    token = Tokens.EXPRESSION_START;
                    break;

                case "]":
                    token = Tokens.EXPRESSION_END;
                    break;

                case "+":
                    token = Tokens.ADDITION_OPERATOR;
                    break;

                case "-":
                    token = Tokens.SUBTRACTION_OPERATOR;
                    break;

                case "*":
                    token = Tokens.MULTIPLICATION_OPERATOR;
                    break;

                case "/":
                    token = Tokens.DIVISION_OPERATOR;
                    break;

                default:
                    token = Tokens.VARIABLE;
            }
        }

        return token;
    }
}

function converter(nodes) {
    let result = "";

    for (const node of nodes) {
        switch (node.type) {
            case "Variable":
                result += `let ${node.name} = ${node.value};\n`;
                break;

            case "PrintExpr":
                result += `console.log("[*]", ${node.value});\n`;
                break;

            case "Condition":
                result += `if (${node.LHS} ${node.equality ? "==" : "!="} ${node.RHS}) {\n${converter(node.body.body)}}\n`;
                break;

            default:
                throw new Error(`Error generating code! Unknown type ${node?.type || "UNKNOWN"}.`);
        }
    }

    return result;
}

const lexer = new Lexer(`
    assuming 6 not equals 7 < log 67 >
    >
    `);
console.log(lexer.parse());
const parser = new Parser(lexer.parse());
let r = parser.parse();
console.warn(r);
console.error(converter(r))

setTimeout(() => {
    eval(converter(r));
}, 1000)