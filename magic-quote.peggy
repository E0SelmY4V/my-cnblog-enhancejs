MagicQuoteExpr '调用表达式'
	= head:Call tail:(_* '.' _* @Call)* {
		return [head, ...tail];
	}

Call '单次调用'
	= tag:Tag '(' _* args:Args? _* ')' {
    	return { tag, args: (args ?? []).map(n => n.trim()) };
    }

Tag '函数名字'
	= $(!(BadChar / _) .)+

Args
	= head:Arg tail:(_* ',' _* @Arg)* {
    	return [head, ...tail];
    }

Arg
	= QuotedArg / PlainArg

QuotedArg '括号括起来的参数'
	= '"' @$(QuoteInnerChar* (Escaped QuoteInnerChar*)*) '"'

Escaped '可被转义字符'
	= '\\"' / '\\\\'

QuoteInnerChar '括号内允许字符'
	= [^"\\]u

PlainArg '纯文本参数'
	= $(!BadChar .)+

BadChar '特殊含义字符'
	= [().",]

_ '空白'
	= [ \t\n\r]