import * as acorn from 'acorn'
import type { Program } from 'acorn'

export interface ParseResult {
    ast: Program
    error: null
}

export interface ParseError {
    ast: null
    error: string
}

export function parseCode(code: string): Program {
    try {
        const ast = acorn.parse(code, {
            ecmaVersion: 2022,
            sourceType: 'script',
            locations: true,
            ranges: true,
            allowAwaitOutsideFunction: true,
            allowReturnOutsideFunction: true
        })
        return ast
    } catch (err) {
        if (err instanceof SyntaxError) {
            throw new Error(`Syntax Error: ${err.message}`)
        }
        throw err
    }
}

export function tryParse(code: string): ParseResult | ParseError {
    try {
        const ast = parseCode(code)
        return { ast, error: null }
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown parse error'
        return { ast: null, error: message }
    }
}
