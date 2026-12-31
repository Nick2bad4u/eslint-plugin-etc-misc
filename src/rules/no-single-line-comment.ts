import type { TSESLint } from "@typescript-eslint/utils";

import { AST_TOKEN_TYPES } from "@typescript-eslint/utils";

import { ruleCreator } from "../_internal/rule-creator.js";

type MessageIds = "forbidden" | "suggestConvertToBlock";

type Options = readonly [
    Readonly<{
        readonly allowDirectiveComments?: boolean;
    }>?,
];

/*
 * TypeScript lowercases these pragma names and reads them only from line
 * comments. A third slash must immediately follow the two removed by ESLint.
 */
const lineOnlyDirectivePattern =
    /^(?:\/\s*<(?:amd-dependency|amd-module|reference)\s.*\/>|\/?\s*@ts-(?:check|nocheck)(?:[\s:]|$))/iv;

/* The TypeScript scanner matches suppression directives case-sensitively. */
const suppressionPattern = /^\/?\s*@ts-(?:expect-error|ignore)/v;

/* Matched against the trimmed value; allowed by `allowDirectiveComments`. */
const directiveCommentPattern =
    /^(?:eslint(?:-|$)|global\s|exported\s|ts-(?:check|expect-error|ignore|nocheck))/v;

const isDirectiveComment = (commentText: string): boolean =>
    suppressionPattern.test(commentText) ||
    directiveCommentPattern.test(commentText.trimStart());

const createConvertToBlockSuggestionFix = (
    commentValue: string,
    commentRange: readonly [number, number]
): TSESLint.ReportFixFunction | undefined => {
    if (commentValue.includes("*/")) {
        return undefined;
    }

    return (fixer) =>
        fixer.replaceTextRange(commentRange, `/*${commentValue} */`);
};

/**
 * Disallow single-line comments except optionally allowed directive comments.
 */
const rule: ReturnType<typeof ruleCreator<Options, MessageIds>> = ruleCreator<
    Options,
    MessageIds
>({
    create: (context) => {
        const [{ allowDirectiveComments = true } = {}] = context.options;

        return {
            Program: () => {
                for (const comment of context.sourceCode.getAllComments()) {
                    if (lineOnlyDirectivePattern.test(comment.value)) {
                        continue;
                    }

                    const isDirective = isDirectiveComment(comment.value);
                    if (
                        comment.type === AST_TOKEN_TYPES.Line &&
                        (!allowDirectiveComments || !isDirective)
                    ) {
                        const suggestionFix = isDirective
                            ? undefined
                            : createConvertToBlockSuggestionFix(
                                  comment.value,
                                  comment.range
                              );

                        context.report({
                            ...(suggestionFix !== undefined && {
                                fix: suggestionFix,
                            }),
                            loc: comment.loc,
                            messageId: "forbidden",
                            ...(suggestionFix !== undefined && {
                                suggest: [
                                    {
                                        fix: suggestionFix,
                                        messageId: "suggestConvertToBlock",
                                    },
                                ],
                            }),
                        });
                    }
                }
            },
        };
    },
    meta: {
        defaultOptions: [{ allowDirectiveComments: true }],
        deprecated: false,
        docs: {
            deprecated: false,
            description: "disallow single-line comments.",
            frozen: false,
            recommended: false,
            url: "https://nick2bad4u.github.io/eslint-plugin-etc-misc/docs/rules/no-single-line-comment",
        },
        fixable: "code",
        hasSuggestions: true,
        languages: ["js/js"],
        messages: {
            forbidden:
                "Single-line comments are not allowed; use block comments instead.",
            suggestConvertToBlock:
                "Convert this single-line comment to a block comment.",
        },
        schema: [
            {
                additionalProperties: false,
                description:
                    "Configuration for allowing directive line comments.",
                properties: {
                    allowDirectiveComments: {
                        description:
                            "Whether to allow line comments used as lint/compiler directives.",
                        type: "boolean",
                    },
                },
                type: "object",
            },
        ],
        type: "suggestion",
    },
    name: "no-single-line-comment",
});

export default rule;
