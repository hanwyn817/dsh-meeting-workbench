window.__ModuleLoader__.load({
  id: "dsh-meeting-workbench",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
var mwHtmlParser=(()=>{var fe=Object.defineProperty;var mt=Object.getOwnPropertyDescriptor;var _t=Object.getOwnPropertyNames;var bt=Object.prototype.hasOwnProperty;var At=(e,t)=>{for(var a in t)fe(e,a,{get:t[a],enumerable:!0})},Nt=(e,t,a,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of _t(t))!bt.call(e,o)&&o!==a&&fe(e,o,{get:()=>t[o],enumerable:!(r=mt(t,o))||r.enumerable});return e};var It=e=>Nt(fe({},"__esModule",{value:!0}),e);var Ya={};At(Ya,{parseFragment:()=>ft});var Ct=new Set([65534,65535,131070,131071,196606,196607,262142,262143,327678,327679,393214,393215,458750,458751,524286,524287,589822,589823,655358,655359,720894,720895,786430,786431,851966,851967,917502,917503,983038,983039,1048574,1048575,1114110,1114111]),m="\uFFFD",s;(function(e){e[e.EOF=-1]="EOF",e[e.NULL=0]="NULL",e[e.TABULATION=9]="TABULATION",e[e.CARRIAGE_RETURN=13]="CARRIAGE_RETURN",e[e.LINE_FEED=10]="LINE_FEED",e[e.FORM_FEED=12]="FORM_FEED",e[e.SPACE=32]="SPACE",e[e.EXCLAMATION_MARK=33]="EXCLAMATION_MARK",e[e.QUOTATION_MARK=34]="QUOTATION_MARK",e[e.AMPERSAND=38]="AMPERSAND",e[e.APOSTROPHE=39]="APOSTROPHE",e[e.HYPHEN_MINUS=45]="HYPHEN_MINUS",e[e.SOLIDUS=47]="SOLIDUS",e[e.DIGIT_0=48]="DIGIT_0",e[e.DIGIT_9=57]="DIGIT_9",e[e.SEMICOLON=59]="SEMICOLON",e[e.LESS_THAN_SIGN=60]="LESS_THAN_SIGN",e[e.EQUALS_SIGN=61]="EQUALS_SIGN",e[e.GREATER_THAN_SIGN=62]="GREATER_THAN_SIGN",e[e.QUESTION_MARK=63]="QUESTION_MARK",e[e.LATIN_CAPITAL_A=65]="LATIN_CAPITAL_A",e[e.LATIN_CAPITAL_Z=90]="LATIN_CAPITAL_Z",e[e.RIGHT_SQUARE_BRACKET=93]="RIGHT_SQUARE_BRACKET",e[e.GRAVE_ACCENT=96]="GRAVE_ACCENT",e[e.LATIN_SMALL_A=97]="LATIN_SMALL_A",e[e.LATIN_SMALL_Z=122]="LATIN_SMALL_Z"})(s||(s={}));var O={DASH_DASH:"--",CDATA_START:"[CDATA[",DOCTYPE:"doctype",SCRIPT:"script",PUBLIC:"public",SYSTEM:"system"};function j(e){return e>=55296&&e<=57343}function Re(e){return e>=56320&&e<=57343}function De(e,t){return(e-55296)*1024+9216+t}function J(e){return e!==32&&e!==10&&e!==13&&e!==9&&e!==12&&e>=1&&e<=31||e>=127&&e<=159}function $(e){return e>=64976&&e<=65007||Ct.has(e)}var d;(function(e){e.controlCharacterInInputStream="control-character-in-input-stream",e.noncharacterInInputStream="noncharacter-in-input-stream",e.surrogateInInputStream="surrogate-in-input-stream",e.nonVoidHtmlElementStartTagWithTrailingSolidus="non-void-html-element-start-tag-with-trailing-solidus",e.endTagWithAttributes="end-tag-with-attributes",e.endTagWithTrailingSolidus="end-tag-with-trailing-solidus",e.unexpectedSolidusInTag="unexpected-solidus-in-tag",e.unexpectedNullCharacter="unexpected-null-character",e.unexpectedQuestionMarkInsteadOfTagName="unexpected-question-mark-instead-of-tag-name",e.invalidFirstCharacterOfTagName="invalid-first-character-of-tag-name",e.unexpectedEqualsSignBeforeAttributeName="unexpected-equals-sign-before-attribute-name",e.missingEndTagName="missing-end-tag-name",e.unexpectedCharacterInAttributeName="unexpected-character-in-attribute-name",e.unknownNamedCharacterReference="unknown-named-character-reference",e.missingSemicolonAfterCharacterReference="missing-semicolon-after-character-reference",e.unexpectedCharacterAfterDoctypeSystemIdentifier="unexpected-character-after-doctype-system-identifier",e.unexpectedCharacterInUnquotedAttributeValue="unexpected-character-in-unquoted-attribute-value",e.eofBeforeTagName="eof-before-tag-name",e.eofInTag="eof-in-tag",e.missingAttributeValue="missing-attribute-value",e.missingWhitespaceBetweenAttributes="missing-whitespace-between-attributes",e.missingWhitespaceAfterDoctypePublicKeyword="missing-whitespace-after-doctype-public-keyword",e.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers="missing-whitespace-between-doctype-public-and-system-identifiers",e.missingWhitespaceAfterDoctypeSystemKeyword="missing-whitespace-after-doctype-system-keyword",e.missingQuoteBeforeDoctypePublicIdentifier="missing-quote-before-doctype-public-identifier",e.missingQuoteBeforeDoctypeSystemIdentifier="missing-quote-before-doctype-system-identifier",e.missingDoctypePublicIdentifier="missing-doctype-public-identifier",e.missingDoctypeSystemIdentifier="missing-doctype-system-identifier",e.abruptDoctypePublicIdentifier="abrupt-doctype-public-identifier",e.abruptDoctypeSystemIdentifier="abrupt-doctype-system-identifier",e.cdataInHtmlContent="cdata-in-html-content",e.incorrectlyOpenedComment="incorrectly-opened-comment",e.eofInScriptHtmlCommentLikeText="eof-in-script-html-comment-like-text",e.eofInDoctype="eof-in-doctype",e.nestedComment="nested-comment",e.abruptClosingOfEmptyComment="abrupt-closing-of-empty-comment",e.eofInComment="eof-in-comment",e.incorrectlyClosedComment="incorrectly-closed-comment",e.eofInCdata="eof-in-cdata",e.absenceOfDigitsInNumericCharacterReference="absence-of-digits-in-numeric-character-reference",e.nullCharacterReference="null-character-reference",e.surrogateCharacterReference="surrogate-character-reference",e.characterReferenceOutsideUnicodeRange="character-reference-outside-unicode-range",e.controlCharacterReference="control-character-reference",e.noncharacterCharacterReference="noncharacter-character-reference",e.missingWhitespaceBeforeDoctypeName="missing-whitespace-before-doctype-name",e.missingDoctypeName="missing-doctype-name",e.invalidCharacterSequenceAfterDoctypeName="invalid-character-sequence-after-doctype-name",e.duplicateAttribute="duplicate-attribute",e.nonConformingDoctype="non-conforming-doctype",e.missingDoctype="missing-doctype",e.misplacedDoctype="misplaced-doctype",e.endTagWithoutMatchingOpenElement="end-tag-without-matching-open-element",e.closingOfElementWithOpenChildElements="closing-of-element-with-open-child-elements",e.disallowedContentInNoscriptInHead="disallowed-content-in-noscript-in-head",e.openElementsLeftAfterEof="open-elements-left-after-eof",e.abandonedHeadElementChild="abandoned-head-element-child",e.misplacedStartTagForHeadElement="misplaced-start-tag-for-head-element",e.nestedNoscriptInHead="nested-noscript-in-head",e.eofInElementThatCanContainOnlyText="eof-in-element-that-can-contain-only-text"})(d||(d={}));var St=65536,Z=class{constructor(t){this.handler=t,this.html="",this.pos=-1,this.lastGapPos=-2,this.gapStack=[],this.skipNextNewLine=!1,this.lastChunkWritten=!1,this.endOfChunkHit=!1,this.bufferWaterline=St,this.isEol=!1,this.lineStartPos=0,this.droppedBufferSize=0,this.line=1,this.lastErrOffset=-1}get col(){return this.pos-this.lineStartPos+ +(this.lastGapPos!==this.pos)}get offset(){return this.droppedBufferSize+this.pos}getError(t,a){let{line:r,col:o,offset:h}=this,l=o+a,_=h+a;return{code:t,startLine:r,endLine:r,startCol:l,endCol:l,startOffset:_,endOffset:_}}_err(t){this.handler.onParseError&&this.lastErrOffset!==this.offset&&(this.lastErrOffset=this.offset,this.handler.onParseError(this.getError(t,0)))}_addGap(){this.gapStack.push(this.lastGapPos),this.lastGapPos=this.pos}_processSurrogate(t){if(this.pos!==this.html.length-1){let a=this.html.charCodeAt(this.pos+1);if(Re(a))return this.pos++,this._addGap(),De(t,a)}else if(!this.lastChunkWritten)return this.endOfChunkHit=!0,s.EOF;return this._err(d.surrogateInInputStream),t}willDropParsedChunk(){return this.pos>this.bufferWaterline}dropParsedChunk(){this.willDropParsedChunk()&&(this.html=this.html.substring(this.pos),this.lineStartPos-=this.pos,this.droppedBufferSize+=this.pos,this.pos=0,this.lastGapPos=-2,this.gapStack.length=0)}write(t,a){this.html.length>0?this.html+=t:this.html=t,this.endOfChunkHit=!1,this.lastChunkWritten=a}insertHtmlAtCurrentPos(t){this.html=this.html.substring(0,this.pos+1)+t+this.html.substring(this.pos+1),this.endOfChunkHit=!1}startsWith(t,a){if(this.pos+t.length>this.html.length)return this.endOfChunkHit=!this.lastChunkWritten,!1;if(a)return this.html.startsWith(t,this.pos);for(let r=0;r<t.length;r++)if((this.html.charCodeAt(this.pos+r)|32)!==t.charCodeAt(r))return!1;return!0}peek(t){let a=this.pos+t;if(a>=this.html.length)return this.endOfChunkHit=!this.lastChunkWritten,s.EOF;let r=this.html.charCodeAt(a);return r===s.CARRIAGE_RETURN?s.LINE_FEED:r}advance(){if(this.pos++,this.isEol&&(this.isEol=!1,this.line++,this.lineStartPos=this.pos),this.pos>=this.html.length)return this.endOfChunkHit=!this.lastChunkWritten,s.EOF;let t=this.html.charCodeAt(this.pos);return t===s.CARRIAGE_RETURN?(this.isEol=!0,this.skipNextNewLine=!0,s.LINE_FEED):t===s.LINE_FEED&&(this.isEol=!0,this.skipNextNewLine)?(this.line--,this.skipNextNewLine=!1,this._addGap(),this.advance()):(this.skipNextNewLine=!1,j(t)&&(t=this._processSurrogate(t)),this.handler.onParseError===null||t>31&&t<127||t===s.LINE_FEED||t===s.CARRIAGE_RETURN||t>159&&t<64976||this._checkForProblematicCharacters(t),t)}_checkForProblematicCharacters(t){J(t)?this._err(d.controlCharacterInInputStream):$(t)&&this._err(d.noncharacterInInputStream)}retreat(t){for(this.pos-=t;this.pos<this.lastGapPos;)this.lastGapPos=this.gapStack.pop(),this.pos--;this.isEol=!1}};var f;(function(e){e[e.CHARACTER=0]="CHARACTER",e[e.NULL_CHARACTER=1]="NULL_CHARACTER",e[e.WHITESPACE_CHARACTER=2]="WHITESPACE_CHARACTER",e[e.START_TAG=3]="START_TAG",e[e.END_TAG=4]="END_TAG",e[e.COMMENT=5]="COMMENT",e[e.DOCTYPE=6]="DOCTYPE",e[e.EOF=7]="EOF",e[e.HIBERNATION=8]="HIBERNATION"})(f||(f={}));function ee(e,t){for(let a=e.attrs.length-1;a>=0;a--)if(e.attrs[a].name===t)return e.attrs[a].value;return null}var te=new Uint16Array('\u1D41<\xD5\u0131\u028A\u049D\u057B\u05D0\u0675\u06DE\u07A2\u07D6\u080F\u0A4A\u0A91\u0DA1\u0E6D\u0F09\u0F26\u10CA\u1228\u12E1\u1415\u149D\u14C3\u14DF\u1525\0\0\0\0\0\0\u156B\u16CD\u198D\u1C12\u1DDD\u1F7E\u2060\u21B0\u228D\u23C0\u23FB\u2442\u2824\u2912\u2D08\u2E48\u2FCE\u3016\u32BA\u3639\u37AC\u38FE\u3A28\u3A71\u3AE0\u3B2E\u0800EMabcfglmnoprstu\\bfms\x7F\x84\x8B\x90\x95\x98\xA6\xB3\xB9\xC8\xCFlig\u803B\xC6\u40C6P\u803B&\u4026cute\u803B\xC1\u40C1reve;\u4102\u0100iyx}rc\u803B\xC2\u40C2;\u4410r;\uC000\u{1D504}rave\u803B\xC0\u40C0pha;\u4391acr;\u4100d;\u6A53\u0100gp\x9D\xA1on;\u4104f;\uC000\u{1D538}plyFunction;\u6061ing\u803B\xC5\u40C5\u0100cs\xBE\xC3r;\uC000\u{1D49C}ign;\u6254ilde\u803B\xC3\u40C3ml\u803B\xC4\u40C4\u0400aceforsu\xE5\xFB\xFE\u0117\u011C\u0122\u0127\u012A\u0100cr\xEA\xF2kslash;\u6216\u0176\xF6\xF8;\u6AE7ed;\u6306y;\u4411\u0180crt\u0105\u010B\u0114ause;\u6235noullis;\u612Ca;\u4392r;\uC000\u{1D505}pf;\uC000\u{1D539}eve;\u42D8c\xF2\u0113mpeq;\u624E\u0700HOacdefhilorsu\u014D\u0151\u0156\u0180\u019E\u01A2\u01B5\u01B7\u01BA\u01DC\u0215\u0273\u0278\u027Ecy;\u4427PY\u803B\xA9\u40A9\u0180cpy\u015D\u0162\u017Aute;\u4106\u0100;i\u0167\u0168\u62D2talDifferentialD;\u6145leys;\u612D\u0200aeio\u0189\u018E\u0194\u0198ron;\u410Cdil\u803B\xC7\u40C7rc;\u4108nint;\u6230ot;\u410A\u0100dn\u01A7\u01ADilla;\u40B8terDot;\u40B7\xF2\u017Fi;\u43A7rcle\u0200DMPT\u01C7\u01CB\u01D1\u01D6ot;\u6299inus;\u6296lus;\u6295imes;\u6297o\u0100cs\u01E2\u01F8kwiseContourIntegral;\u6232eCurly\u0100DQ\u0203\u020FoubleQuote;\u601Duote;\u6019\u0200lnpu\u021E\u0228\u0247\u0255on\u0100;e\u0225\u0226\u6237;\u6A74\u0180git\u022F\u0236\u023Aruent;\u6261nt;\u622FourIntegral;\u622E\u0100fr\u024C\u024E;\u6102oduct;\u6210nterClockwiseContourIntegral;\u6233oss;\u6A2Fcr;\uC000\u{1D49E}p\u0100;C\u0284\u0285\u62D3ap;\u624D\u0580DJSZacefios\u02A0\u02AC\u02B0\u02B4\u02B8\u02CB\u02D7\u02E1\u02E6\u0333\u048D\u0100;o\u0179\u02A5trahd;\u6911cy;\u4402cy;\u4405cy;\u440F\u0180grs\u02BF\u02C4\u02C7ger;\u6021r;\u61A1hv;\u6AE4\u0100ay\u02D0\u02D5ron;\u410E;\u4414l\u0100;t\u02DD\u02DE\u6207a;\u4394r;\uC000\u{1D507}\u0100af\u02EB\u0327\u0100cm\u02F0\u0322ritical\u0200ADGT\u0300\u0306\u0316\u031Ccute;\u40B4o\u0174\u030B\u030D;\u42D9bleAcute;\u42DDrave;\u4060ilde;\u42DCond;\u62C4ferentialD;\u6146\u0470\u033D\0\0\0\u0342\u0354\0\u0405f;\uC000\u{1D53B}\u0180;DE\u0348\u0349\u034D\u40A8ot;\u60DCqual;\u6250ble\u0300CDLRUV\u0363\u0372\u0382\u03CF\u03E2\u03F8ontourIntegra\xEC\u0239o\u0274\u0379\0\0\u037B\xBB\u0349nArrow;\u61D3\u0100eo\u0387\u03A4ft\u0180ART\u0390\u0396\u03A1rrow;\u61D0ightArrow;\u61D4e\xE5\u02CAng\u0100LR\u03AB\u03C4eft\u0100AR\u03B3\u03B9rrow;\u67F8ightArrow;\u67FAightArrow;\u67F9ight\u0100AT\u03D8\u03DErrow;\u61D2ee;\u62A8p\u0241\u03E9\0\0\u03EFrrow;\u61D1ownArrow;\u61D5erticalBar;\u6225n\u0300ABLRTa\u0412\u042A\u0430\u045E\u047F\u037Crrow\u0180;BU\u041D\u041E\u0422\u6193ar;\u6913pArrow;\u61F5reve;\u4311eft\u02D2\u043A\0\u0446\0\u0450ightVector;\u6950eeVector;\u695Eector\u0100;B\u0459\u045A\u61BDar;\u6956ight\u01D4\u0467\0\u0471eeVector;\u695Fector\u0100;B\u047A\u047B\u61C1ar;\u6957ee\u0100;A\u0486\u0487\u62A4rrow;\u61A7\u0100ct\u0492\u0497r;\uC000\u{1D49F}rok;\u4110\u0800NTacdfglmopqstux\u04BD\u04C0\u04C4\u04CB\u04DE\u04E2\u04E7\u04EE\u04F5\u0521\u052F\u0536\u0552\u055D\u0560\u0565G;\u414AH\u803B\xD0\u40D0cute\u803B\xC9\u40C9\u0180aiy\u04D2\u04D7\u04DCron;\u411Arc\u803B\xCA\u40CA;\u442Dot;\u4116r;\uC000\u{1D508}rave\u803B\xC8\u40C8ement;\u6208\u0100ap\u04FA\u04FEcr;\u4112ty\u0253\u0506\0\0\u0512mallSquare;\u65FBerySmallSquare;\u65AB\u0100gp\u0526\u052Aon;\u4118f;\uC000\u{1D53C}silon;\u4395u\u0100ai\u053C\u0549l\u0100;T\u0542\u0543\u6A75ilde;\u6242librium;\u61CC\u0100ci\u0557\u055Ar;\u6130m;\u6A73a;\u4397ml\u803B\xCB\u40CB\u0100ip\u056A\u056Fsts;\u6203onentialE;\u6147\u0280cfios\u0585\u0588\u058D\u05B2\u05CCy;\u4424r;\uC000\u{1D509}lled\u0253\u0597\0\0\u05A3mallSquare;\u65FCerySmallSquare;\u65AA\u0370\u05BA\0\u05BF\0\0\u05C4f;\uC000\u{1D53D}All;\u6200riertrf;\u6131c\xF2\u05CB\u0600JTabcdfgorst\u05E8\u05EC\u05EF\u05FA\u0600\u0612\u0616\u061B\u061D\u0623\u066C\u0672cy;\u4403\u803B>\u403Emma\u0100;d\u05F7\u05F8\u4393;\u43DCreve;\u411E\u0180eiy\u0607\u060C\u0610dil;\u4122rc;\u411C;\u4413ot;\u4120r;\uC000\u{1D50A};\u62D9pf;\uC000\u{1D53E}eater\u0300EFGLST\u0635\u0644\u064E\u0656\u065B\u0666qual\u0100;L\u063E\u063F\u6265ess;\u62DBullEqual;\u6267reater;\u6AA2ess;\u6277lantEqual;\u6A7Eilde;\u6273cr;\uC000\u{1D4A2};\u626B\u0400Aacfiosu\u0685\u068B\u0696\u069B\u069E\u06AA\u06BE\u06CARDcy;\u442A\u0100ct\u0690\u0694ek;\u42C7;\u405Eirc;\u4124r;\u610ClbertSpace;\u610B\u01F0\u06AF\0\u06B2f;\u610DizontalLine;\u6500\u0100ct\u06C3\u06C5\xF2\u06A9rok;\u4126mp\u0144\u06D0\u06D8ownHum\xF0\u012Fqual;\u624F\u0700EJOacdfgmnostu\u06FA\u06FE\u0703\u0707\u070E\u071A\u071E\u0721\u0728\u0744\u0778\u078B\u078F\u0795cy;\u4415lig;\u4132cy;\u4401cute\u803B\xCD\u40CD\u0100iy\u0713\u0718rc\u803B\xCE\u40CE;\u4418ot;\u4130r;\u6111rave\u803B\xCC\u40CC\u0180;ap\u0720\u072F\u073F\u0100cg\u0734\u0737r;\u412AinaryI;\u6148lie\xF3\u03DD\u01F4\u0749\0\u0762\u0100;e\u074D\u074E\u622C\u0100gr\u0753\u0758ral;\u622Bsection;\u62C2isible\u0100CT\u076C\u0772omma;\u6063imes;\u6062\u0180gpt\u077F\u0783\u0788on;\u412Ef;\uC000\u{1D540}a;\u4399cr;\u6110ilde;\u4128\u01EB\u079A\0\u079Ecy;\u4406l\u803B\xCF\u40CF\u0280cfosu\u07AC\u07B7\u07BC\u07C2\u07D0\u0100iy\u07B1\u07B5rc;\u4134;\u4419r;\uC000\u{1D50D}pf;\uC000\u{1D541}\u01E3\u07C7\0\u07CCr;\uC000\u{1D4A5}rcy;\u4408kcy;\u4404\u0380HJacfos\u07E4\u07E8\u07EC\u07F1\u07FD\u0802\u0808cy;\u4425cy;\u440Cppa;\u439A\u0100ey\u07F6\u07FBdil;\u4136;\u441Ar;\uC000\u{1D50E}pf;\uC000\u{1D542}cr;\uC000\u{1D4A6}\u0580JTaceflmost\u0825\u0829\u082C\u0850\u0863\u09B3\u09B8\u09C7\u09CD\u0A37\u0A47cy;\u4409\u803B<\u403C\u0280cmnpr\u0837\u083C\u0841\u0844\u084Dute;\u4139bda;\u439Bg;\u67EAlacetrf;\u6112r;\u619E\u0180aey\u0857\u085C\u0861ron;\u413Ddil;\u413B;\u441B\u0100fs\u0868\u0970t\u0500ACDFRTUVar\u087E\u08A9\u08B1\u08E0\u08E6\u08FC\u092F\u095B\u0390\u096A\u0100nr\u0883\u088FgleBracket;\u67E8row\u0180;BR\u0899\u089A\u089E\u6190ar;\u61E4ightArrow;\u61C6eiling;\u6308o\u01F5\u08B7\0\u08C3bleBracket;\u67E6n\u01D4\u08C8\0\u08D2eeVector;\u6961ector\u0100;B\u08DB\u08DC\u61C3ar;\u6959loor;\u630Aight\u0100AV\u08EF\u08F5rrow;\u6194ector;\u694E\u0100er\u0901\u0917e\u0180;AV\u0909\u090A\u0910\u62A3rrow;\u61A4ector;\u695Aiangle\u0180;BE\u0924\u0925\u0929\u62B2ar;\u69CFqual;\u62B4p\u0180DTV\u0937\u0942\u094CownVector;\u6951eeVector;\u6960ector\u0100;B\u0956\u0957\u61BFar;\u6958ector\u0100;B\u0965\u0966\u61BCar;\u6952ight\xE1\u039Cs\u0300EFGLST\u097E\u098B\u0995\u099D\u09A2\u09ADqualGreater;\u62DAullEqual;\u6266reater;\u6276ess;\u6AA1lantEqual;\u6A7Dilde;\u6272r;\uC000\u{1D50F}\u0100;e\u09BD\u09BE\u62D8ftarrow;\u61DAidot;\u413F\u0180npw\u09D4\u0A16\u0A1Bg\u0200LRlr\u09DE\u09F7\u0A02\u0A10eft\u0100AR\u09E6\u09ECrrow;\u67F5ightArrow;\u67F7ightArrow;\u67F6eft\u0100ar\u03B3\u0A0Aight\xE1\u03BFight\xE1\u03CAf;\uC000\u{1D543}er\u0100LR\u0A22\u0A2CeftArrow;\u6199ightArrow;\u6198\u0180cht\u0A3E\u0A40\u0A42\xF2\u084C;\u61B0rok;\u4141;\u626A\u0400acefiosu\u0A5A\u0A5D\u0A60\u0A77\u0A7C\u0A85\u0A8B\u0A8Ep;\u6905y;\u441C\u0100dl\u0A65\u0A6FiumSpace;\u605Flintrf;\u6133r;\uC000\u{1D510}nusPlus;\u6213pf;\uC000\u{1D544}c\xF2\u0A76;\u439C\u0480Jacefostu\u0AA3\u0AA7\u0AAD\u0AC0\u0B14\u0B19\u0D91\u0D97\u0D9Ecy;\u440Acute;\u4143\u0180aey\u0AB4\u0AB9\u0ABEron;\u4147dil;\u4145;\u441D\u0180gsw\u0AC7\u0AF0\u0B0Eative\u0180MTV\u0AD3\u0ADF\u0AE8ediumSpace;\u600Bhi\u0100cn\u0AE6\u0AD8\xEB\u0AD9eryThi\xEE\u0AD9ted\u0100GL\u0AF8\u0B06reaterGreate\xF2\u0673essLes\xF3\u0A48Line;\u400Ar;\uC000\u{1D511}\u0200Bnpt\u0B22\u0B28\u0B37\u0B3Areak;\u6060BreakingSpace;\u40A0f;\u6115\u0680;CDEGHLNPRSTV\u0B55\u0B56\u0B6A\u0B7C\u0BA1\u0BEB\u0C04\u0C5E\u0C84\u0CA6\u0CD8\u0D61\u0D85\u6AEC\u0100ou\u0B5B\u0B64ngruent;\u6262pCap;\u626DoubleVerticalBar;\u6226\u0180lqx\u0B83\u0B8A\u0B9Bement;\u6209ual\u0100;T\u0B92\u0B93\u6260ilde;\uC000\u2242\u0338ists;\u6204reater\u0380;EFGLST\u0BB6\u0BB7\u0BBD\u0BC9\u0BD3\u0BD8\u0BE5\u626Fqual;\u6271ullEqual;\uC000\u2267\u0338reater;\uC000\u226B\u0338ess;\u6279lantEqual;\uC000\u2A7E\u0338ilde;\u6275ump\u0144\u0BF2\u0BFDownHump;\uC000\u224E\u0338qual;\uC000\u224F\u0338e\u0100fs\u0C0A\u0C27tTriangle\u0180;BE\u0C1A\u0C1B\u0C21\u62EAar;\uC000\u29CF\u0338qual;\u62ECs\u0300;EGLST\u0C35\u0C36\u0C3C\u0C44\u0C4B\u0C58\u626Equal;\u6270reater;\u6278ess;\uC000\u226A\u0338lantEqual;\uC000\u2A7D\u0338ilde;\u6274ested\u0100GL\u0C68\u0C79reaterGreater;\uC000\u2AA2\u0338essLess;\uC000\u2AA1\u0338recedes\u0180;ES\u0C92\u0C93\u0C9B\u6280qual;\uC000\u2AAF\u0338lantEqual;\u62E0\u0100ei\u0CAB\u0CB9verseElement;\u620CghtTriangle\u0180;BE\u0CCB\u0CCC\u0CD2\u62EBar;\uC000\u29D0\u0338qual;\u62ED\u0100qu\u0CDD\u0D0CuareSu\u0100bp\u0CE8\u0CF9set\u0100;E\u0CF0\u0CF3\uC000\u228F\u0338qual;\u62E2erset\u0100;E\u0D03\u0D06\uC000\u2290\u0338qual;\u62E3\u0180bcp\u0D13\u0D24\u0D4Eset\u0100;E\u0D1B\u0D1E\uC000\u2282\u20D2qual;\u6288ceeds\u0200;EST\u0D32\u0D33\u0D3B\u0D46\u6281qual;\uC000\u2AB0\u0338lantEqual;\u62E1ilde;\uC000\u227F\u0338erset\u0100;E\u0D58\u0D5B\uC000\u2283\u20D2qual;\u6289ilde\u0200;EFT\u0D6E\u0D6F\u0D75\u0D7F\u6241qual;\u6244ullEqual;\u6247ilde;\u6249erticalBar;\u6224cr;\uC000\u{1D4A9}ilde\u803B\xD1\u40D1;\u439D\u0700Eacdfgmoprstuv\u0DBD\u0DC2\u0DC9\u0DD5\u0DDB\u0DE0\u0DE7\u0DFC\u0E02\u0E20\u0E22\u0E32\u0E3F\u0E44lig;\u4152cute\u803B\xD3\u40D3\u0100iy\u0DCE\u0DD3rc\u803B\xD4\u40D4;\u441Eblac;\u4150r;\uC000\u{1D512}rave\u803B\xD2\u40D2\u0180aei\u0DEE\u0DF2\u0DF6cr;\u414Cga;\u43A9cron;\u439Fpf;\uC000\u{1D546}enCurly\u0100DQ\u0E0E\u0E1AoubleQuote;\u601Cuote;\u6018;\u6A54\u0100cl\u0E27\u0E2Cr;\uC000\u{1D4AA}ash\u803B\xD8\u40D8i\u016C\u0E37\u0E3Cde\u803B\xD5\u40D5es;\u6A37ml\u803B\xD6\u40D6er\u0100BP\u0E4B\u0E60\u0100ar\u0E50\u0E53r;\u603Eac\u0100ek\u0E5A\u0E5C;\u63DEet;\u63B4arenthesis;\u63DC\u0480acfhilors\u0E7F\u0E87\u0E8A\u0E8F\u0E92\u0E94\u0E9D\u0EB0\u0EFCrtialD;\u6202y;\u441Fr;\uC000\u{1D513}i;\u43A6;\u43A0usMinus;\u40B1\u0100ip\u0EA2\u0EADncareplan\xE5\u069Df;\u6119\u0200;eio\u0EB9\u0EBA\u0EE0\u0EE4\u6ABBcedes\u0200;EST\u0EC8\u0EC9\u0ECF\u0EDA\u627Aqual;\u6AAFlantEqual;\u627Cilde;\u627Eme;\u6033\u0100dp\u0EE9\u0EEEuct;\u620Fortion\u0100;a\u0225\u0EF9l;\u621D\u0100ci\u0F01\u0F06r;\uC000\u{1D4AB};\u43A8\u0200Ufos\u0F11\u0F16\u0F1B\u0F1FOT\u803B"\u4022r;\uC000\u{1D514}pf;\u611Acr;\uC000\u{1D4AC}\u0600BEacefhiorsu\u0F3E\u0F43\u0F47\u0F60\u0F73\u0FA7\u0FAA\u0FAD\u1096\u10A9\u10B4\u10BEarr;\u6910G\u803B\xAE\u40AE\u0180cnr\u0F4E\u0F53\u0F56ute;\u4154g;\u67EBr\u0100;t\u0F5C\u0F5D\u61A0l;\u6916\u0180aey\u0F67\u0F6C\u0F71ron;\u4158dil;\u4156;\u4420\u0100;v\u0F78\u0F79\u611Cerse\u0100EU\u0F82\u0F99\u0100lq\u0F87\u0F8Eement;\u620Builibrium;\u61CBpEquilibrium;\u696Fr\xBB\u0F79o;\u43A1ght\u0400ACDFTUVa\u0FC1\u0FEB\u0FF3\u1022\u1028\u105B\u1087\u03D8\u0100nr\u0FC6\u0FD2gleBracket;\u67E9row\u0180;BL\u0FDC\u0FDD\u0FE1\u6192ar;\u61E5eftArrow;\u61C4eiling;\u6309o\u01F5\u0FF9\0\u1005bleBracket;\u67E7n\u01D4\u100A\0\u1014eeVector;\u695Dector\u0100;B\u101D\u101E\u61C2ar;\u6955loor;\u630B\u0100er\u102D\u1043e\u0180;AV\u1035\u1036\u103C\u62A2rrow;\u61A6ector;\u695Biangle\u0180;BE\u1050\u1051\u1055\u62B3ar;\u69D0qual;\u62B5p\u0180DTV\u1063\u106E\u1078ownVector;\u694FeeVector;\u695Cector\u0100;B\u1082\u1083\u61BEar;\u6954ector\u0100;B\u1091\u1092\u61C0ar;\u6953\u0100pu\u109B\u109Ef;\u611DndImplies;\u6970ightarrow;\u61DB\u0100ch\u10B9\u10BCr;\u611B;\u61B1leDelayed;\u69F4\u0680HOacfhimoqstu\u10E4\u10F1\u10F7\u10FD\u1119\u111E\u1151\u1156\u1161\u1167\u11B5\u11BB\u11BF\u0100Cc\u10E9\u10EEHcy;\u4429y;\u4428FTcy;\u442Ccute;\u415A\u0280;aeiy\u1108\u1109\u110E\u1113\u1117\u6ABCron;\u4160dil;\u415Erc;\u415C;\u4421r;\uC000\u{1D516}ort\u0200DLRU\u112A\u1134\u113E\u1149ownArrow\xBB\u041EeftArrow\xBB\u089AightArrow\xBB\u0FDDpArrow;\u6191gma;\u43A3allCircle;\u6218pf;\uC000\u{1D54A}\u0272\u116D\0\0\u1170t;\u621Aare\u0200;ISU\u117B\u117C\u1189\u11AF\u65A1ntersection;\u6293u\u0100bp\u118F\u119Eset\u0100;E\u1197\u1198\u628Fqual;\u6291erset\u0100;E\u11A8\u11A9\u6290qual;\u6292nion;\u6294cr;\uC000\u{1D4AE}ar;\u62C6\u0200bcmp\u11C8\u11DB\u1209\u120B\u0100;s\u11CD\u11CE\u62D0et\u0100;E\u11CD\u11D5qual;\u6286\u0100ch\u11E0\u1205eeds\u0200;EST\u11ED\u11EE\u11F4\u11FF\u627Bqual;\u6AB0lantEqual;\u627Dilde;\u627FTh\xE1\u0F8C;\u6211\u0180;es\u1212\u1213\u1223\u62D1rset\u0100;E\u121C\u121D\u6283qual;\u6287et\xBB\u1213\u0580HRSacfhiors\u123E\u1244\u1249\u1255\u125E\u1271\u1276\u129F\u12C2\u12C8\u12D1ORN\u803B\xDE\u40DEADE;\u6122\u0100Hc\u124E\u1252cy;\u440By;\u4426\u0100bu\u125A\u125C;\u4009;\u43A4\u0180aey\u1265\u126A\u126Fron;\u4164dil;\u4162;\u4422r;\uC000\u{1D517}\u0100ei\u127B\u1289\u01F2\u1280\0\u1287efore;\u6234a;\u4398\u0100cn\u128E\u1298kSpace;\uC000\u205F\u200ASpace;\u6009lde\u0200;EFT\u12AB\u12AC\u12B2\u12BC\u623Cqual;\u6243ullEqual;\u6245ilde;\u6248pf;\uC000\u{1D54B}ipleDot;\u60DB\u0100ct\u12D6\u12DBr;\uC000\u{1D4AF}rok;\u4166\u0AE1\u12F7\u130E\u131A\u1326\0\u132C\u1331\0\0\0\0\0\u1338\u133D\u1377\u1385\0\u13FF\u1404\u140A\u1410\u0100cr\u12FB\u1301ute\u803B\xDA\u40DAr\u0100;o\u1307\u1308\u619Fcir;\u6949r\u01E3\u1313\0\u1316y;\u440Eve;\u416C\u0100iy\u131E\u1323rc\u803B\xDB\u40DB;\u4423blac;\u4170r;\uC000\u{1D518}rave\u803B\xD9\u40D9acr;\u416A\u0100di\u1341\u1369er\u0100BP\u1348\u135D\u0100ar\u134D\u1350r;\u405Fac\u0100ek\u1357\u1359;\u63DFet;\u63B5arenthesis;\u63DDon\u0100;P\u1370\u1371\u62C3lus;\u628E\u0100gp\u137B\u137Fon;\u4172f;\uC000\u{1D54C}\u0400ADETadps\u1395\u13AE\u13B8\u13C4\u03E8\u13D2\u13D7\u13F3rrow\u0180;BD\u1150\u13A0\u13A4ar;\u6912ownArrow;\u61C5ownArrow;\u6195quilibrium;\u696Eee\u0100;A\u13CB\u13CC\u62A5rrow;\u61A5own\xE1\u03F3er\u0100LR\u13DE\u13E8eftArrow;\u6196ightArrow;\u6197i\u0100;l\u13F9\u13FA\u43D2on;\u43A5ing;\u416Ecr;\uC000\u{1D4B0}ilde;\u4168ml\u803B\xDC\u40DC\u0480Dbcdefosv\u1427\u142C\u1430\u1433\u143E\u1485\u148A\u1490\u1496ash;\u62ABar;\u6AEBy;\u4412ash\u0100;l\u143B\u143C\u62A9;\u6AE6\u0100er\u1443\u1445;\u62C1\u0180bty\u144C\u1450\u147Aar;\u6016\u0100;i\u144F\u1455cal\u0200BLST\u1461\u1465\u146A\u1474ar;\u6223ine;\u407Ceparator;\u6758ilde;\u6240ThinSpace;\u600Ar;\uC000\u{1D519}pf;\uC000\u{1D54D}cr;\uC000\u{1D4B1}dash;\u62AA\u0280cefos\u14A7\u14AC\u14B1\u14B6\u14BCirc;\u4174dge;\u62C0r;\uC000\u{1D51A}pf;\uC000\u{1D54E}cr;\uC000\u{1D4B2}\u0200fios\u14CB\u14D0\u14D2\u14D8r;\uC000\u{1D51B};\u439Epf;\uC000\u{1D54F}cr;\uC000\u{1D4B3}\u0480AIUacfosu\u14F1\u14F5\u14F9\u14FD\u1504\u150F\u1514\u151A\u1520cy;\u442Fcy;\u4407cy;\u442Ecute\u803B\xDD\u40DD\u0100iy\u1509\u150Drc;\u4176;\u442Br;\uC000\u{1D51C}pf;\uC000\u{1D550}cr;\uC000\u{1D4B4}ml;\u4178\u0400Hacdefos\u1535\u1539\u153F\u154B\u154F\u155D\u1560\u1564cy;\u4416cute;\u4179\u0100ay\u1544\u1549ron;\u417D;\u4417ot;\u417B\u01F2\u1554\0\u155BoWidt\xE8\u0AD9a;\u4396r;\u6128pf;\u6124cr;\uC000\u{1D4B5}\u0BE1\u1583\u158A\u1590\0\u15B0\u15B6\u15BF\0\0\0\0\u15C6\u15DB\u15EB\u165F\u166D\0\u1695\u169B\u16B2\u16B9\0\u16BEcute\u803B\xE1\u40E1reve;\u4103\u0300;Ediuy\u159C\u159D\u15A1\u15A3\u15A8\u15AD\u623E;\uC000\u223E\u0333;\u623Frc\u803B\xE2\u40E2te\u80BB\xB4\u0306;\u4430lig\u803B\xE6\u40E6\u0100;r\xB2\u15BA;\uC000\u{1D51E}rave\u803B\xE0\u40E0\u0100ep\u15CA\u15D6\u0100fp\u15CF\u15D4sym;\u6135\xE8\u15D3ha;\u43B1\u0100ap\u15DFc\u0100cl\u15E4\u15E7r;\u4101g;\u6A3F\u0264\u15F0\0\0\u160A\u0280;adsv\u15FA\u15FB\u15FF\u1601\u1607\u6227nd;\u6A55;\u6A5Clope;\u6A58;\u6A5A\u0380;elmrsz\u1618\u1619\u161B\u161E\u163F\u164F\u1659\u6220;\u69A4e\xBB\u1619sd\u0100;a\u1625\u1626\u6221\u0461\u1630\u1632\u1634\u1636\u1638\u163A\u163C\u163E;\u69A8;\u69A9;\u69AA;\u69AB;\u69AC;\u69AD;\u69AE;\u69AFt\u0100;v\u1645\u1646\u621Fb\u0100;d\u164C\u164D\u62BE;\u699D\u0100pt\u1654\u1657h;\u6222\xBB\xB9arr;\u637C\u0100gp\u1663\u1667on;\u4105f;\uC000\u{1D552}\u0380;Eaeiop\u12C1\u167B\u167D\u1682\u1684\u1687\u168A;\u6A70cir;\u6A6F;\u624Ad;\u624Bs;\u4027rox\u0100;e\u12C1\u1692\xF1\u1683ing\u803B\xE5\u40E5\u0180cty\u16A1\u16A6\u16A8r;\uC000\u{1D4B6};\u402Amp\u0100;e\u12C1\u16AF\xF1\u0288ilde\u803B\xE3\u40E3ml\u803B\xE4\u40E4\u0100ci\u16C2\u16C8onin\xF4\u0272nt;\u6A11\u0800Nabcdefiklnoprsu\u16ED\u16F1\u1730\u173C\u1743\u1748\u1778\u177D\u17E0\u17E6\u1839\u1850\u170D\u193D\u1948\u1970ot;\u6AED\u0100cr\u16F6\u171Ek\u0200ceps\u1700\u1705\u170D\u1713ong;\u624Cpsilon;\u43F6rime;\u6035im\u0100;e\u171A\u171B\u623Dq;\u62CD\u0176\u1722\u1726ee;\u62BDed\u0100;g\u172C\u172D\u6305e\xBB\u172Drk\u0100;t\u135C\u1737brk;\u63B6\u0100oy\u1701\u1741;\u4431quo;\u601E\u0280cmprt\u1753\u175B\u1761\u1764\u1768aus\u0100;e\u010A\u0109ptyv;\u69B0s\xE9\u170Cno\xF5\u0113\u0180ahw\u176F\u1771\u1773;\u43B2;\u6136een;\u626Cr;\uC000\u{1D51F}g\u0380costuvw\u178D\u179D\u17B3\u17C1\u17D5\u17DB\u17DE\u0180aiu\u1794\u1796\u179A\xF0\u0760rc;\u65EFp\xBB\u1371\u0180dpt\u17A4\u17A8\u17ADot;\u6A00lus;\u6A01imes;\u6A02\u0271\u17B9\0\0\u17BEcup;\u6A06ar;\u6605riangle\u0100du\u17CD\u17D2own;\u65BDp;\u65B3plus;\u6A04e\xE5\u1444\xE5\u14ADarow;\u690D\u0180ako\u17ED\u1826\u1835\u0100cn\u17F2\u1823k\u0180lst\u17FA\u05AB\u1802ozenge;\u69EBriangle\u0200;dlr\u1812\u1813\u1818\u181D\u65B4own;\u65BEeft;\u65C2ight;\u65B8k;\u6423\u01B1\u182B\0\u1833\u01B2\u182F\0\u1831;\u6592;\u65914;\u6593ck;\u6588\u0100eo\u183E\u184D\u0100;q\u1843\u1846\uC000=\u20E5uiv;\uC000\u2261\u20E5t;\u6310\u0200ptwx\u1859\u185E\u1867\u186Cf;\uC000\u{1D553}\u0100;t\u13CB\u1863om\xBB\u13CCtie;\u62C8\u0600DHUVbdhmptuv\u1885\u1896\u18AA\u18BB\u18D7\u18DB\u18EC\u18FF\u1905\u190A\u1910\u1921\u0200LRlr\u188E\u1890\u1892\u1894;\u6557;\u6554;\u6556;\u6553\u0280;DUdu\u18A1\u18A2\u18A4\u18A6\u18A8\u6550;\u6566;\u6569;\u6564;\u6567\u0200LRlr\u18B3\u18B5\u18B7\u18B9;\u655D;\u655A;\u655C;\u6559\u0380;HLRhlr\u18CA\u18CB\u18CD\u18CF\u18D1\u18D3\u18D5\u6551;\u656C;\u6563;\u6560;\u656B;\u6562;\u655Fox;\u69C9\u0200LRlr\u18E4\u18E6\u18E8\u18EA;\u6555;\u6552;\u6510;\u650C\u0280;DUdu\u06BD\u18F7\u18F9\u18FB\u18FD;\u6565;\u6568;\u652C;\u6534inus;\u629Flus;\u629Eimes;\u62A0\u0200LRlr\u1919\u191B\u191D\u191F;\u655B;\u6558;\u6518;\u6514\u0380;HLRhlr\u1930\u1931\u1933\u1935\u1937\u1939\u193B\u6502;\u656A;\u6561;\u655E;\u653C;\u6524;\u651C\u0100ev\u0123\u1942bar\u803B\xA6\u40A6\u0200ceio\u1951\u1956\u195A\u1960r;\uC000\u{1D4B7}mi;\u604Fm\u0100;e\u171A\u171Cl\u0180;bh\u1968\u1969\u196B\u405C;\u69C5sub;\u67C8\u016C\u1974\u197El\u0100;e\u1979\u197A\u6022t\xBB\u197Ap\u0180;Ee\u012F\u1985\u1987;\u6AAE\u0100;q\u06DC\u06DB\u0CE1\u19A7\0\u19E8\u1A11\u1A15\u1A32\0\u1A37\u1A50\0\0\u1AB4\0\0\u1AC1\0\0\u1B21\u1B2E\u1B4D\u1B52\0\u1BFD\0\u1C0C\u0180cpr\u19AD\u19B2\u19DDute;\u4107\u0300;abcds\u19BF\u19C0\u19C4\u19CA\u19D5\u19D9\u6229nd;\u6A44rcup;\u6A49\u0100au\u19CF\u19D2p;\u6A4Bp;\u6A47ot;\u6A40;\uC000\u2229\uFE00\u0100eo\u19E2\u19E5t;\u6041\xEE\u0693\u0200aeiu\u19F0\u19FB\u1A01\u1A05\u01F0\u19F5\0\u19F8s;\u6A4Don;\u410Ddil\u803B\xE7\u40E7rc;\u4109ps\u0100;s\u1A0C\u1A0D\u6A4Cm;\u6A50ot;\u410B\u0180dmn\u1A1B\u1A20\u1A26il\u80BB\xB8\u01ADptyv;\u69B2t\u8100\xA2;e\u1A2D\u1A2E\u40A2r\xE4\u01B2r;\uC000\u{1D520}\u0180cei\u1A3D\u1A40\u1A4Dy;\u4447ck\u0100;m\u1A47\u1A48\u6713ark\xBB\u1A48;\u43C7r\u0380;Ecefms\u1A5F\u1A60\u1A62\u1A6B\u1AA4\u1AAA\u1AAE\u65CB;\u69C3\u0180;el\u1A69\u1A6A\u1A6D\u42C6q;\u6257e\u0261\u1A74\0\0\u1A88rrow\u0100lr\u1A7C\u1A81eft;\u61BAight;\u61BB\u0280RSacd\u1A92\u1A94\u1A96\u1A9A\u1A9F\xBB\u0F47;\u64C8st;\u629Birc;\u629Aash;\u629Dnint;\u6A10id;\u6AEFcir;\u69C2ubs\u0100;u\u1ABB\u1ABC\u6663it\xBB\u1ABC\u02EC\u1AC7\u1AD4\u1AFA\0\u1B0Aon\u0100;e\u1ACD\u1ACE\u403A\u0100;q\xC7\xC6\u026D\u1AD9\0\0\u1AE2a\u0100;t\u1ADE\u1ADF\u402C;\u4040\u0180;fl\u1AE8\u1AE9\u1AEB\u6201\xEE\u1160e\u0100mx\u1AF1\u1AF6ent\xBB\u1AE9e\xF3\u024D\u01E7\u1AFE\0\u1B07\u0100;d\u12BB\u1B02ot;\u6A6Dn\xF4\u0246\u0180fry\u1B10\u1B14\u1B17;\uC000\u{1D554}o\xE4\u0254\u8100\xA9;s\u0155\u1B1Dr;\u6117\u0100ao\u1B25\u1B29rr;\u61B5ss;\u6717\u0100cu\u1B32\u1B37r;\uC000\u{1D4B8}\u0100bp\u1B3C\u1B44\u0100;e\u1B41\u1B42\u6ACF;\u6AD1\u0100;e\u1B49\u1B4A\u6AD0;\u6AD2dot;\u62EF\u0380delprvw\u1B60\u1B6C\u1B77\u1B82\u1BAC\u1BD4\u1BF9arr\u0100lr\u1B68\u1B6A;\u6938;\u6935\u0270\u1B72\0\0\u1B75r;\u62DEc;\u62DFarr\u0100;p\u1B7F\u1B80\u61B6;\u693D\u0300;bcdos\u1B8F\u1B90\u1B96\u1BA1\u1BA5\u1BA8\u622Arcap;\u6A48\u0100au\u1B9B\u1B9Ep;\u6A46p;\u6A4Aot;\u628Dr;\u6A45;\uC000\u222A\uFE00\u0200alrv\u1BB5\u1BBF\u1BDE\u1BE3rr\u0100;m\u1BBC\u1BBD\u61B7;\u693Cy\u0180evw\u1BC7\u1BD4\u1BD8q\u0270\u1BCE\0\0\u1BD2re\xE3\u1B73u\xE3\u1B75ee;\u62CEedge;\u62CFen\u803B\xA4\u40A4earrow\u0100lr\u1BEE\u1BF3eft\xBB\u1B80ight\xBB\u1BBDe\xE4\u1BDD\u0100ci\u1C01\u1C07onin\xF4\u01F7nt;\u6231lcty;\u632D\u0980AHabcdefhijlorstuwz\u1C38\u1C3B\u1C3F\u1C5D\u1C69\u1C75\u1C8A\u1C9E\u1CAC\u1CB7\u1CFB\u1CFF\u1D0D\u1D7B\u1D91\u1DAB\u1DBB\u1DC6\u1DCDr\xF2\u0381ar;\u6965\u0200glrs\u1C48\u1C4D\u1C52\u1C54ger;\u6020eth;\u6138\xF2\u1133h\u0100;v\u1C5A\u1C5B\u6010\xBB\u090A\u016B\u1C61\u1C67arow;\u690Fa\xE3\u0315\u0100ay\u1C6E\u1C73ron;\u410F;\u4434\u0180;ao\u0332\u1C7C\u1C84\u0100gr\u02BF\u1C81r;\u61CAtseq;\u6A77\u0180glm\u1C91\u1C94\u1C98\u803B\xB0\u40B0ta;\u43B4ptyv;\u69B1\u0100ir\u1CA3\u1CA8sht;\u697F;\uC000\u{1D521}ar\u0100lr\u1CB3\u1CB5\xBB\u08DC\xBB\u101E\u0280aegsv\u1CC2\u0378\u1CD6\u1CDC\u1CE0m\u0180;os\u0326\u1CCA\u1CD4nd\u0100;s\u0326\u1CD1uit;\u6666amma;\u43DDin;\u62F2\u0180;io\u1CE7\u1CE8\u1CF8\u40F7de\u8100\xF7;o\u1CE7\u1CF0ntimes;\u62C7n\xF8\u1CF7cy;\u4452c\u026F\u1D06\0\0\u1D0Arn;\u631Eop;\u630D\u0280lptuw\u1D18\u1D1D\u1D22\u1D49\u1D55lar;\u4024f;\uC000\u{1D555}\u0280;emps\u030B\u1D2D\u1D37\u1D3D\u1D42q\u0100;d\u0352\u1D33ot;\u6251inus;\u6238lus;\u6214quare;\u62A1blebarwedg\xE5\xFAn\u0180adh\u112E\u1D5D\u1D67ownarrow\xF3\u1C83arpoon\u0100lr\u1D72\u1D76ef\xF4\u1CB4igh\xF4\u1CB6\u0162\u1D7F\u1D85karo\xF7\u0F42\u026F\u1D8A\0\0\u1D8Ern;\u631Fop;\u630C\u0180cot\u1D98\u1DA3\u1DA6\u0100ry\u1D9D\u1DA1;\uC000\u{1D4B9};\u4455l;\u69F6rok;\u4111\u0100dr\u1DB0\u1DB4ot;\u62F1i\u0100;f\u1DBA\u1816\u65BF\u0100ah\u1DC0\u1DC3r\xF2\u0429a\xF2\u0FA6angle;\u69A6\u0100ci\u1DD2\u1DD5y;\u445Fgrarr;\u67FF\u0900Dacdefglmnopqrstux\u1E01\u1E09\u1E19\u1E38\u0578\u1E3C\u1E49\u1E61\u1E7E\u1EA5\u1EAF\u1EBD\u1EE1\u1F2A\u1F37\u1F44\u1F4E\u1F5A\u0100Do\u1E06\u1D34o\xF4\u1C89\u0100cs\u1E0E\u1E14ute\u803B\xE9\u40E9ter;\u6A6E\u0200aioy\u1E22\u1E27\u1E31\u1E36ron;\u411Br\u0100;c\u1E2D\u1E2E\u6256\u803B\xEA\u40EAlon;\u6255;\u444Dot;\u4117\u0100Dr\u1E41\u1E45ot;\u6252;\uC000\u{1D522}\u0180;rs\u1E50\u1E51\u1E57\u6A9Aave\u803B\xE8\u40E8\u0100;d\u1E5C\u1E5D\u6A96ot;\u6A98\u0200;ils\u1E6A\u1E6B\u1E72\u1E74\u6A99nters;\u63E7;\u6113\u0100;d\u1E79\u1E7A\u6A95ot;\u6A97\u0180aps\u1E85\u1E89\u1E97cr;\u4113ty\u0180;sv\u1E92\u1E93\u1E95\u6205et\xBB\u1E93p\u01001;\u1E9D\u1EA4\u0133\u1EA1\u1EA3;\u6004;\u6005\u6003\u0100gs\u1EAA\u1EAC;\u414Bp;\u6002\u0100gp\u1EB4\u1EB8on;\u4119f;\uC000\u{1D556}\u0180als\u1EC4\u1ECE\u1ED2r\u0100;s\u1ECA\u1ECB\u62D5l;\u69E3us;\u6A71i\u0180;lv\u1EDA\u1EDB\u1EDF\u43B5on\xBB\u1EDB;\u43F5\u0200csuv\u1EEA\u1EF3\u1F0B\u1F23\u0100io\u1EEF\u1E31rc\xBB\u1E2E\u0269\u1EF9\0\0\u1EFB\xED\u0548ant\u0100gl\u1F02\u1F06tr\xBB\u1E5Dess\xBB\u1E7A\u0180aei\u1F12\u1F16\u1F1Als;\u403Dst;\u625Fv\u0100;D\u0235\u1F20D;\u6A78parsl;\u69E5\u0100Da\u1F2F\u1F33ot;\u6253rr;\u6971\u0180cdi\u1F3E\u1F41\u1EF8r;\u612Fo\xF4\u0352\u0100ah\u1F49\u1F4B;\u43B7\u803B\xF0\u40F0\u0100mr\u1F53\u1F57l\u803B\xEB\u40EBo;\u60AC\u0180cip\u1F61\u1F64\u1F67l;\u4021s\xF4\u056E\u0100eo\u1F6C\u1F74ctatio\xEE\u0559nential\xE5\u0579\u09E1\u1F92\0\u1F9E\0\u1FA1\u1FA7\0\0\u1FC6\u1FCC\0\u1FD3\0\u1FE6\u1FEA\u2000\0\u2008\u205Allingdotse\xF1\u1E44y;\u4444male;\u6640\u0180ilr\u1FAD\u1FB3\u1FC1lig;\u8000\uFB03\u0269\u1FB9\0\0\u1FBDg;\u8000\uFB00ig;\u8000\uFB04;\uC000\u{1D523}lig;\u8000\uFB01lig;\uC000fj\u0180alt\u1FD9\u1FDC\u1FE1t;\u666Dig;\u8000\uFB02ns;\u65B1of;\u4192\u01F0\u1FEE\0\u1FF3f;\uC000\u{1D557}\u0100ak\u05BF\u1FF7\u0100;v\u1FFC\u1FFD\u62D4;\u6AD9artint;\u6A0D\u0100ao\u200C\u2055\u0100cs\u2011\u2052\u03B1\u201A\u2030\u2038\u2045\u2048\0\u2050\u03B2\u2022\u2025\u2027\u202A\u202C\0\u202E\u803B\xBD\u40BD;\u6153\u803B\xBC\u40BC;\u6155;\u6159;\u615B\u01B3\u2034\0\u2036;\u6154;\u6156\u02B4\u203E\u2041\0\0\u2043\u803B\xBE\u40BE;\u6157;\u615C5;\u6158\u01B6\u204C\0\u204E;\u615A;\u615D8;\u615El;\u6044wn;\u6322cr;\uC000\u{1D4BB}\u0880Eabcdefgijlnorstv\u2082\u2089\u209F\u20A5\u20B0\u20B4\u20F0\u20F5\u20FA\u20FF\u2103\u2112\u2138\u0317\u213E\u2152\u219E\u0100;l\u064D\u2087;\u6A8C\u0180cmp\u2090\u2095\u209Dute;\u41F5ma\u0100;d\u209C\u1CDA\u43B3;\u6A86reve;\u411F\u0100iy\u20AA\u20AErc;\u411D;\u4433ot;\u4121\u0200;lqs\u063E\u0642\u20BD\u20C9\u0180;qs\u063E\u064C\u20C4lan\xF4\u0665\u0200;cdl\u0665\u20D2\u20D5\u20E5c;\u6AA9ot\u0100;o\u20DC\u20DD\u6A80\u0100;l\u20E2\u20E3\u6A82;\u6A84\u0100;e\u20EA\u20ED\uC000\u22DB\uFE00s;\u6A94r;\uC000\u{1D524}\u0100;g\u0673\u061Bmel;\u6137cy;\u4453\u0200;Eaj\u065A\u210C\u210E\u2110;\u6A92;\u6AA5;\u6AA4\u0200Eaes\u211B\u211D\u2129\u2134;\u6269p\u0100;p\u2123\u2124\u6A8Arox\xBB\u2124\u0100;q\u212E\u212F\u6A88\u0100;q\u212E\u211Bim;\u62E7pf;\uC000\u{1D558}\u0100ci\u2143\u2146r;\u610Am\u0180;el\u066B\u214E\u2150;\u6A8E;\u6A90\u8300>;cdlqr\u05EE\u2160\u216A\u216E\u2173\u2179\u0100ci\u2165\u2167;\u6AA7r;\u6A7Aot;\u62D7Par;\u6995uest;\u6A7C\u0280adels\u2184\u216A\u2190\u0656\u219B\u01F0\u2189\0\u218Epro\xF8\u209Er;\u6978q\u0100lq\u063F\u2196les\xF3\u2088i\xED\u066B\u0100en\u21A3\u21ADrtneqq;\uC000\u2269\uFE00\xC5\u21AA\u0500Aabcefkosy\u21C4\u21C7\u21F1\u21F5\u21FA\u2218\u221D\u222F\u2268\u227Dr\xF2\u03A0\u0200ilmr\u21D0\u21D4\u21D7\u21DBrs\xF0\u1484f\xBB\u2024il\xF4\u06A9\u0100dr\u21E0\u21E4cy;\u444A\u0180;cw\u08F4\u21EB\u21EFir;\u6948;\u61ADar;\u610Firc;\u4125\u0180alr\u2201\u220E\u2213rts\u0100;u\u2209\u220A\u6665it\xBB\u220Alip;\u6026con;\u62B9r;\uC000\u{1D525}s\u0100ew\u2223\u2229arow;\u6925arow;\u6926\u0280amopr\u223A\u223E\u2243\u225E\u2263rr;\u61FFtht;\u623Bk\u0100lr\u2249\u2253eftarrow;\u61A9ightarrow;\u61AAf;\uC000\u{1D559}bar;\u6015\u0180clt\u226F\u2274\u2278r;\uC000\u{1D4BD}as\xE8\u21F4rok;\u4127\u0100bp\u2282\u2287ull;\u6043hen\xBB\u1C5B\u0AE1\u22A3\0\u22AA\0\u22B8\u22C5\u22CE\0\u22D5\u22F3\0\0\u22F8\u2322\u2367\u2362\u237F\0\u2386\u23AA\u23B4cute\u803B\xED\u40ED\u0180;iy\u0771\u22B0\u22B5rc\u803B\xEE\u40EE;\u4438\u0100cx\u22BC\u22BFy;\u4435cl\u803B\xA1\u40A1\u0100fr\u039F\u22C9;\uC000\u{1D526}rave\u803B\xEC\u40EC\u0200;ino\u073E\u22DD\u22E9\u22EE\u0100in\u22E2\u22E6nt;\u6A0Ct;\u622Dfin;\u69DCta;\u6129lig;\u4133\u0180aop\u22FE\u231A\u231D\u0180cgt\u2305\u2308\u2317r;\u412B\u0180elp\u071F\u230F\u2313in\xE5\u078Ear\xF4\u0720h;\u4131f;\u62B7ed;\u41B5\u0280;cfot\u04F4\u232C\u2331\u233D\u2341are;\u6105in\u0100;t\u2338\u2339\u621Eie;\u69DDdo\xF4\u2319\u0280;celp\u0757\u234C\u2350\u235B\u2361al;\u62BA\u0100gr\u2355\u2359er\xF3\u1563\xE3\u234Darhk;\u6A17rod;\u6A3C\u0200cgpt\u236F\u2372\u2376\u237By;\u4451on;\u412Ff;\uC000\u{1D55A}a;\u43B9uest\u803B\xBF\u40BF\u0100ci\u238A\u238Fr;\uC000\u{1D4BE}n\u0280;Edsv\u04F4\u239B\u239D\u23A1\u04F3;\u62F9ot;\u62F5\u0100;v\u23A6\u23A7\u62F4;\u62F3\u0100;i\u0777\u23AElde;\u4129\u01EB\u23B8\0\u23BCcy;\u4456l\u803B\xEF\u40EF\u0300cfmosu\u23CC\u23D7\u23DC\u23E1\u23E7\u23F5\u0100iy\u23D1\u23D5rc;\u4135;\u4439r;\uC000\u{1D527}ath;\u4237pf;\uC000\u{1D55B}\u01E3\u23EC\0\u23F1r;\uC000\u{1D4BF}rcy;\u4458kcy;\u4454\u0400acfghjos\u240B\u2416\u2422\u2427\u242D\u2431\u2435\u243Bppa\u0100;v\u2413\u2414\u43BA;\u43F0\u0100ey\u241B\u2420dil;\u4137;\u443Ar;\uC000\u{1D528}reen;\u4138cy;\u4445cy;\u445Cpf;\uC000\u{1D55C}cr;\uC000\u{1D4C0}\u0B80ABEHabcdefghjlmnoprstuv\u2470\u2481\u2486\u248D\u2491\u250E\u253D\u255A\u2580\u264E\u265E\u2665\u2679\u267D\u269A\u26B2\u26D8\u275D\u2768\u278B\u27C0\u2801\u2812\u0180art\u2477\u247A\u247Cr\xF2\u09C6\xF2\u0395ail;\u691Barr;\u690E\u0100;g\u0994\u248B;\u6A8Bar;\u6962\u0963\u24A5\0\u24AA\0\u24B1\0\0\0\0\0\u24B5\u24BA\0\u24C6\u24C8\u24CD\0\u24F9ute;\u413Amptyv;\u69B4ra\xEE\u084Cbda;\u43BBg\u0180;dl\u088E\u24C1\u24C3;\u6991\xE5\u088E;\u6A85uo\u803B\xAB\u40ABr\u0400;bfhlpst\u0899\u24DE\u24E6\u24E9\u24EB\u24EE\u24F1\u24F5\u0100;f\u089D\u24E3s;\u691Fs;\u691D\xEB\u2252p;\u61ABl;\u6939im;\u6973l;\u61A2\u0180;ae\u24FF\u2500\u2504\u6AABil;\u6919\u0100;s\u2509\u250A\u6AAD;\uC000\u2AAD\uFE00\u0180abr\u2515\u2519\u251Drr;\u690Crk;\u6772\u0100ak\u2522\u252Cc\u0100ek\u2528\u252A;\u407B;\u405B\u0100es\u2531\u2533;\u698Bl\u0100du\u2539\u253B;\u698F;\u698D\u0200aeuy\u2546\u254B\u2556\u2558ron;\u413E\u0100di\u2550\u2554il;\u413C\xEC\u08B0\xE2\u2529;\u443B\u0200cqrs\u2563\u2566\u256D\u257Da;\u6936uo\u0100;r\u0E19\u1746\u0100du\u2572\u2577har;\u6967shar;\u694Bh;\u61B2\u0280;fgqs\u258B\u258C\u0989\u25F3\u25FF\u6264t\u0280ahlrt\u2598\u25A4\u25B7\u25C2\u25E8rrow\u0100;t\u0899\u25A1a\xE9\u24F6arpoon\u0100du\u25AF\u25B4own\xBB\u045Ap\xBB\u0966eftarrows;\u61C7ight\u0180ahs\u25CD\u25D6\u25DErrow\u0100;s\u08F4\u08A7arpoon\xF3\u0F98quigarro\xF7\u21F0hreetimes;\u62CB\u0180;qs\u258B\u0993\u25FAlan\xF4\u09AC\u0280;cdgs\u09AC\u260A\u260D\u261D\u2628c;\u6AA8ot\u0100;o\u2614\u2615\u6A7F\u0100;r\u261A\u261B\u6A81;\u6A83\u0100;e\u2622\u2625\uC000\u22DA\uFE00s;\u6A93\u0280adegs\u2633\u2639\u263D\u2649\u264Bppro\xF8\u24C6ot;\u62D6q\u0100gq\u2643\u2645\xF4\u0989gt\xF2\u248C\xF4\u099Bi\xED\u09B2\u0180ilr\u2655\u08E1\u265Asht;\u697C;\uC000\u{1D529}\u0100;E\u099C\u2663;\u6A91\u0161\u2669\u2676r\u0100du\u25B2\u266E\u0100;l\u0965\u2673;\u696Alk;\u6584cy;\u4459\u0280;acht\u0A48\u2688\u268B\u2691\u2696r\xF2\u25C1orne\xF2\u1D08ard;\u696Bri;\u65FA\u0100io\u269F\u26A4dot;\u4140ust\u0100;a\u26AC\u26AD\u63B0che\xBB\u26AD\u0200Eaes\u26BB\u26BD\u26C9\u26D4;\u6268p\u0100;p\u26C3\u26C4\u6A89rox\xBB\u26C4\u0100;q\u26CE\u26CF\u6A87\u0100;q\u26CE\u26BBim;\u62E6\u0400abnoptwz\u26E9\u26F4\u26F7\u271A\u272F\u2741\u2747\u2750\u0100nr\u26EE\u26F1g;\u67ECr;\u61FDr\xEB\u08C1g\u0180lmr\u26FF\u270D\u2714eft\u0100ar\u09E6\u2707ight\xE1\u09F2apsto;\u67FCight\xE1\u09FDparrow\u0100lr\u2725\u2729ef\xF4\u24EDight;\u61AC\u0180afl\u2736\u2739\u273Dr;\u6985;\uC000\u{1D55D}us;\u6A2Dimes;\u6A34\u0161\u274B\u274Fst;\u6217\xE1\u134E\u0180;ef\u2757\u2758\u1800\u65CAnge\xBB\u2758ar\u0100;l\u2764\u2765\u4028t;\u6993\u0280achmt\u2773\u2776\u277C\u2785\u2787r\xF2\u08A8orne\xF2\u1D8Car\u0100;d\u0F98\u2783;\u696D;\u600Eri;\u62BF\u0300achiqt\u2798\u279D\u0A40\u27A2\u27AE\u27BBquo;\u6039r;\uC000\u{1D4C1}m\u0180;eg\u09B2\u27AA\u27AC;\u6A8D;\u6A8F\u0100bu\u252A\u27B3o\u0100;r\u0E1F\u27B9;\u601Arok;\u4142\u8400<;cdhilqr\u082B\u27D2\u2639\u27DC\u27E0\u27E5\u27EA\u27F0\u0100ci\u27D7\u27D9;\u6AA6r;\u6A79re\xE5\u25F2mes;\u62C9arr;\u6976uest;\u6A7B\u0100Pi\u27F5\u27F9ar;\u6996\u0180;ef\u2800\u092D\u181B\u65C3r\u0100du\u2807\u280Dshar;\u694Ahar;\u6966\u0100en\u2817\u2821rtneqq;\uC000\u2268\uFE00\xC5\u281E\u0700Dacdefhilnopsu\u2840\u2845\u2882\u288E\u2893\u28A0\u28A5\u28A8\u28DA\u28E2\u28E4\u0A83\u28F3\u2902Dot;\u623A\u0200clpr\u284E\u2852\u2863\u287Dr\u803B\xAF\u40AF\u0100et\u2857\u2859;\u6642\u0100;e\u285E\u285F\u6720se\xBB\u285F\u0100;s\u103B\u2868to\u0200;dlu\u103B\u2873\u2877\u287Bow\xEE\u048Cef\xF4\u090F\xF0\u13D1ker;\u65AE\u0100oy\u2887\u288Cmma;\u6A29;\u443Cash;\u6014asuredangle\xBB\u1626r;\uC000\u{1D52A}o;\u6127\u0180cdn\u28AF\u28B4\u28C9ro\u803B\xB5\u40B5\u0200;acd\u1464\u28BD\u28C0\u28C4s\xF4\u16A7ir;\u6AF0ot\u80BB\xB7\u01B5us\u0180;bd\u28D2\u1903\u28D3\u6212\u0100;u\u1D3C\u28D8;\u6A2A\u0163\u28DE\u28E1p;\u6ADB\xF2\u2212\xF0\u0A81\u0100dp\u28E9\u28EEels;\u62A7f;\uC000\u{1D55E}\u0100ct\u28F8\u28FDr;\uC000\u{1D4C2}pos\xBB\u159D\u0180;lm\u2909\u290A\u290D\u43BCtimap;\u62B8\u0C00GLRVabcdefghijlmoprstuvw\u2942\u2953\u297E\u2989\u2998\u29DA\u29E9\u2A15\u2A1A\u2A58\u2A5D\u2A83\u2A95\u2AA4\u2AA8\u2B04\u2B07\u2B44\u2B7F\u2BAE\u2C34\u2C67\u2C7C\u2CE9\u0100gt\u2947\u294B;\uC000\u22D9\u0338\u0100;v\u2950\u0BCF\uC000\u226B\u20D2\u0180elt\u295A\u2972\u2976ft\u0100ar\u2961\u2967rrow;\u61CDightarrow;\u61CE;\uC000\u22D8\u0338\u0100;v\u297B\u0C47\uC000\u226A\u20D2ightarrow;\u61CF\u0100Dd\u298E\u2993ash;\u62AFash;\u62AE\u0280bcnpt\u29A3\u29A7\u29AC\u29B1\u29CCla\xBB\u02DEute;\u4144g;\uC000\u2220\u20D2\u0280;Eiop\u0D84\u29BC\u29C0\u29C5\u29C8;\uC000\u2A70\u0338d;\uC000\u224B\u0338s;\u4149ro\xF8\u0D84ur\u0100;a\u29D3\u29D4\u666El\u0100;s\u29D3\u0B38\u01F3\u29DF\0\u29E3p\u80BB\xA0\u0B37mp\u0100;e\u0BF9\u0C00\u0280aeouy\u29F4\u29FE\u2A03\u2A10\u2A13\u01F0\u29F9\0\u29FB;\u6A43on;\u4148dil;\u4146ng\u0100;d\u0D7E\u2A0Aot;\uC000\u2A6D\u0338p;\u6A42;\u443Dash;\u6013\u0380;Aadqsx\u0B92\u2A29\u2A2D\u2A3B\u2A41\u2A45\u2A50rr;\u61D7r\u0100hr\u2A33\u2A36k;\u6924\u0100;o\u13F2\u13F0ot;\uC000\u2250\u0338ui\xF6\u0B63\u0100ei\u2A4A\u2A4Ear;\u6928\xED\u0B98ist\u0100;s\u0BA0\u0B9Fr;\uC000\u{1D52B}\u0200Eest\u0BC5\u2A66\u2A79\u2A7C\u0180;qs\u0BBC\u2A6D\u0BE1\u0180;qs\u0BBC\u0BC5\u2A74lan\xF4\u0BE2i\xED\u0BEA\u0100;r\u0BB6\u2A81\xBB\u0BB7\u0180Aap\u2A8A\u2A8D\u2A91r\xF2\u2971rr;\u61AEar;\u6AF2\u0180;sv\u0F8D\u2A9C\u0F8C\u0100;d\u2AA1\u2AA2\u62FC;\u62FAcy;\u445A\u0380AEadest\u2AB7\u2ABA\u2ABE\u2AC2\u2AC5\u2AF6\u2AF9r\xF2\u2966;\uC000\u2266\u0338rr;\u619Ar;\u6025\u0200;fqs\u0C3B\u2ACE\u2AE3\u2AEFt\u0100ar\u2AD4\u2AD9rro\xF7\u2AC1ightarro\xF7\u2A90\u0180;qs\u0C3B\u2ABA\u2AEAlan\xF4\u0C55\u0100;s\u0C55\u2AF4\xBB\u0C36i\xED\u0C5D\u0100;r\u0C35\u2AFEi\u0100;e\u0C1A\u0C25i\xE4\u0D90\u0100pt\u2B0C\u2B11f;\uC000\u{1D55F}\u8180\xAC;in\u2B19\u2B1A\u2B36\u40ACn\u0200;Edv\u0B89\u2B24\u2B28\u2B2E;\uC000\u22F9\u0338ot;\uC000\u22F5\u0338\u01E1\u0B89\u2B33\u2B35;\u62F7;\u62F6i\u0100;v\u0CB8\u2B3C\u01E1\u0CB8\u2B41\u2B43;\u62FE;\u62FD\u0180aor\u2B4B\u2B63\u2B69r\u0200;ast\u0B7B\u2B55\u2B5A\u2B5Flle\xEC\u0B7Bl;\uC000\u2AFD\u20E5;\uC000\u2202\u0338lint;\u6A14\u0180;ce\u0C92\u2B70\u2B73u\xE5\u0CA5\u0100;c\u0C98\u2B78\u0100;e\u0C92\u2B7D\xF1\u0C98\u0200Aait\u2B88\u2B8B\u2B9D\u2BA7r\xF2\u2988rr\u0180;cw\u2B94\u2B95\u2B99\u619B;\uC000\u2933\u0338;\uC000\u219D\u0338ghtarrow\xBB\u2B95ri\u0100;e\u0CCB\u0CD6\u0380chimpqu\u2BBD\u2BCD\u2BD9\u2B04\u0B78\u2BE4\u2BEF\u0200;cer\u0D32\u2BC6\u0D37\u2BC9u\xE5\u0D45;\uC000\u{1D4C3}ort\u026D\u2B05\0\0\u2BD6ar\xE1\u2B56m\u0100;e\u0D6E\u2BDF\u0100;q\u0D74\u0D73su\u0100bp\u2BEB\u2BED\xE5\u0CF8\xE5\u0D0B\u0180bcp\u2BF6\u2C11\u2C19\u0200;Ees\u2BFF\u2C00\u0D22\u2C04\u6284;\uC000\u2AC5\u0338et\u0100;e\u0D1B\u2C0Bq\u0100;q\u0D23\u2C00c\u0100;e\u0D32\u2C17\xF1\u0D38\u0200;Ees\u2C22\u2C23\u0D5F\u2C27\u6285;\uC000\u2AC6\u0338et\u0100;e\u0D58\u2C2Eq\u0100;q\u0D60\u2C23\u0200gilr\u2C3D\u2C3F\u2C45\u2C47\xEC\u0BD7lde\u803B\xF1\u40F1\xE7\u0C43iangle\u0100lr\u2C52\u2C5Ceft\u0100;e\u0C1A\u2C5A\xF1\u0C26ight\u0100;e\u0CCB\u2C65\xF1\u0CD7\u0100;m\u2C6C\u2C6D\u43BD\u0180;es\u2C74\u2C75\u2C79\u4023ro;\u6116p;\u6007\u0480DHadgilrs\u2C8F\u2C94\u2C99\u2C9E\u2CA3\u2CB0\u2CB6\u2CD3\u2CE3ash;\u62ADarr;\u6904p;\uC000\u224D\u20D2ash;\u62AC\u0100et\u2CA8\u2CAC;\uC000\u2265\u20D2;\uC000>\u20D2nfin;\u69DE\u0180Aet\u2CBD\u2CC1\u2CC5rr;\u6902;\uC000\u2264\u20D2\u0100;r\u2CCA\u2CCD\uC000<\u20D2ie;\uC000\u22B4\u20D2\u0100At\u2CD8\u2CDCrr;\u6903rie;\uC000\u22B5\u20D2im;\uC000\u223C\u20D2\u0180Aan\u2CF0\u2CF4\u2D02rr;\u61D6r\u0100hr\u2CFA\u2CFDk;\u6923\u0100;o\u13E7\u13E5ear;\u6927\u1253\u1A95\0\0\0\0\0\0\0\0\0\0\0\0\0\u2D2D\0\u2D38\u2D48\u2D60\u2D65\u2D72\u2D84\u1B07\0\0\u2D8D\u2DAB\0\u2DC8\u2DCE\0\u2DDC\u2E19\u2E2B\u2E3E\u2E43\u0100cs\u2D31\u1A97ute\u803B\xF3\u40F3\u0100iy\u2D3C\u2D45r\u0100;c\u1A9E\u2D42\u803B\xF4\u40F4;\u443E\u0280abios\u1AA0\u2D52\u2D57\u01C8\u2D5Alac;\u4151v;\u6A38old;\u69BClig;\u4153\u0100cr\u2D69\u2D6Dir;\u69BF;\uC000\u{1D52C}\u036F\u2D79\0\0\u2D7C\0\u2D82n;\u42DBave\u803B\xF2\u40F2;\u69C1\u0100bm\u2D88\u0DF4ar;\u69B5\u0200acit\u2D95\u2D98\u2DA5\u2DA8r\xF2\u1A80\u0100ir\u2D9D\u2DA0r;\u69BEoss;\u69BBn\xE5\u0E52;\u69C0\u0180aei\u2DB1\u2DB5\u2DB9cr;\u414Dga;\u43C9\u0180cdn\u2DC0\u2DC5\u01CDron;\u43BF;\u69B6pf;\uC000\u{1D560}\u0180ael\u2DD4\u2DD7\u01D2r;\u69B7rp;\u69B9\u0380;adiosv\u2DEA\u2DEB\u2DEE\u2E08\u2E0D\u2E10\u2E16\u6228r\xF2\u1A86\u0200;efm\u2DF7\u2DF8\u2E02\u2E05\u6A5Dr\u0100;o\u2DFE\u2DFF\u6134f\xBB\u2DFF\u803B\xAA\u40AA\u803B\xBA\u40BAgof;\u62B6r;\u6A56lope;\u6A57;\u6A5B\u0180clo\u2E1F\u2E21\u2E27\xF2\u2E01ash\u803B\xF8\u40F8l;\u6298i\u016C\u2E2F\u2E34de\u803B\xF5\u40F5es\u0100;a\u01DB\u2E3As;\u6A36ml\u803B\xF6\u40F6bar;\u633D\u0AE1\u2E5E\0\u2E7D\0\u2E80\u2E9D\0\u2EA2\u2EB9\0\0\u2ECB\u0E9C\0\u2F13\0\0\u2F2B\u2FBC\0\u2FC8r\u0200;ast\u0403\u2E67\u2E72\u0E85\u8100\xB6;l\u2E6D\u2E6E\u40B6le\xEC\u0403\u0269\u2E78\0\0\u2E7Bm;\u6AF3;\u6AFDy;\u443Fr\u0280cimpt\u2E8B\u2E8F\u2E93\u1865\u2E97nt;\u4025od;\u402Eil;\u6030enk;\u6031r;\uC000\u{1D52D}\u0180imo\u2EA8\u2EB0\u2EB4\u0100;v\u2EAD\u2EAE\u43C6;\u43D5ma\xF4\u0A76ne;\u660E\u0180;tv\u2EBF\u2EC0\u2EC8\u43C0chfork\xBB\u1FFD;\u43D6\u0100au\u2ECF\u2EDFn\u0100ck\u2ED5\u2EDDk\u0100;h\u21F4\u2EDB;\u610E\xF6\u21F4s\u0480;abcdemst\u2EF3\u2EF4\u1908\u2EF9\u2EFD\u2F04\u2F06\u2F0A\u2F0E\u402Bcir;\u6A23ir;\u6A22\u0100ou\u1D40\u2F02;\u6A25;\u6A72n\u80BB\xB1\u0E9Dim;\u6A26wo;\u6A27\u0180ipu\u2F19\u2F20\u2F25ntint;\u6A15f;\uC000\u{1D561}nd\u803B\xA3\u40A3\u0500;Eaceinosu\u0EC8\u2F3F\u2F41\u2F44\u2F47\u2F81\u2F89\u2F92\u2F7E\u2FB6;\u6AB3p;\u6AB7u\xE5\u0ED9\u0100;c\u0ECE\u2F4C\u0300;acens\u0EC8\u2F59\u2F5F\u2F66\u2F68\u2F7Eppro\xF8\u2F43urlye\xF1\u0ED9\xF1\u0ECE\u0180aes\u2F6F\u2F76\u2F7Approx;\u6AB9qq;\u6AB5im;\u62E8i\xED\u0EDFme\u0100;s\u2F88\u0EAE\u6032\u0180Eas\u2F78\u2F90\u2F7A\xF0\u2F75\u0180dfp\u0EEC\u2F99\u2FAF\u0180als\u2FA0\u2FA5\u2FAAlar;\u632Eine;\u6312urf;\u6313\u0100;t\u0EFB\u2FB4\xEF\u0EFBrel;\u62B0\u0100ci\u2FC0\u2FC5r;\uC000\u{1D4C5};\u43C8ncsp;\u6008\u0300fiopsu\u2FDA\u22E2\u2FDF\u2FE5\u2FEB\u2FF1r;\uC000\u{1D52E}pf;\uC000\u{1D562}rime;\u6057cr;\uC000\u{1D4C6}\u0180aeo\u2FF8\u3009\u3013t\u0100ei\u2FFE\u3005rnion\xF3\u06B0nt;\u6A16st\u0100;e\u3010\u3011\u403F\xF1\u1F19\xF4\u0F14\u0A80ABHabcdefhilmnoprstux\u3040\u3051\u3055\u3059\u30E0\u310E\u312B\u3147\u3162\u3172\u318E\u3206\u3215\u3224\u3229\u3258\u326E\u3272\u3290\u32B0\u32B7\u0180art\u3047\u304A\u304Cr\xF2\u10B3\xF2\u03DDail;\u691Car\xF2\u1C65ar;\u6964\u0380cdenqrt\u3068\u3075\u3078\u307F\u308F\u3094\u30CC\u0100eu\u306D\u3071;\uC000\u223D\u0331te;\u4155i\xE3\u116Emptyv;\u69B3g\u0200;del\u0FD1\u3089\u308B\u308D;\u6992;\u69A5\xE5\u0FD1uo\u803B\xBB\u40BBr\u0580;abcfhlpstw\u0FDC\u30AC\u30AF\u30B7\u30B9\u30BC\u30BE\u30C0\u30C3\u30C7\u30CAp;\u6975\u0100;f\u0FE0\u30B4s;\u6920;\u6933s;\u691E\xEB\u225D\xF0\u272El;\u6945im;\u6974l;\u61A3;\u619D\u0100ai\u30D1\u30D5il;\u691Ao\u0100;n\u30DB\u30DC\u6236al\xF3\u0F1E\u0180abr\u30E7\u30EA\u30EEr\xF2\u17E5rk;\u6773\u0100ak\u30F3\u30FDc\u0100ek\u30F9\u30FB;\u407D;\u405D\u0100es\u3102\u3104;\u698Cl\u0100du\u310A\u310C;\u698E;\u6990\u0200aeuy\u3117\u311C\u3127\u3129ron;\u4159\u0100di\u3121\u3125il;\u4157\xEC\u0FF2\xE2\u30FA;\u4440\u0200clqs\u3134\u3137\u313D\u3144a;\u6937dhar;\u6969uo\u0100;r\u020E\u020Dh;\u61B3\u0180acg\u314E\u315F\u0F44l\u0200;ips\u0F78\u3158\u315B\u109Cn\xE5\u10BBar\xF4\u0FA9t;\u65AD\u0180ilr\u3169\u1023\u316Esht;\u697D;\uC000\u{1D52F}\u0100ao\u3177\u3186r\u0100du\u317D\u317F\xBB\u047B\u0100;l\u1091\u3184;\u696C\u0100;v\u318B\u318C\u43C1;\u43F1\u0180gns\u3195\u31F9\u31FCht\u0300ahlrst\u31A4\u31B0\u31C2\u31D8\u31E4\u31EErrow\u0100;t\u0FDC\u31ADa\xE9\u30C8arpoon\u0100du\u31BB\u31BFow\xEE\u317Ep\xBB\u1092eft\u0100ah\u31CA\u31D0rrow\xF3\u0FEAarpoon\xF3\u0551ightarrows;\u61C9quigarro\xF7\u30CBhreetimes;\u62CCg;\u42DAingdotse\xF1\u1F32\u0180ahm\u320D\u3210\u3213r\xF2\u0FEAa\xF2\u0551;\u600Foust\u0100;a\u321E\u321F\u63B1che\xBB\u321Fmid;\u6AEE\u0200abpt\u3232\u323D\u3240\u3252\u0100nr\u3237\u323Ag;\u67EDr;\u61FEr\xEB\u1003\u0180afl\u3247\u324A\u324Er;\u6986;\uC000\u{1D563}us;\u6A2Eimes;\u6A35\u0100ap\u325D\u3267r\u0100;g\u3263\u3264\u4029t;\u6994olint;\u6A12ar\xF2\u31E3\u0200achq\u327B\u3280\u10BC\u3285quo;\u603Ar;\uC000\u{1D4C7}\u0100bu\u30FB\u328Ao\u0100;r\u0214\u0213\u0180hir\u3297\u329B\u32A0re\xE5\u31F8mes;\u62CAi\u0200;efl\u32AA\u1059\u1821\u32AB\u65B9tri;\u69CEluhar;\u6968;\u611E\u0D61\u32D5\u32DB\u32DF\u332C\u3338\u3371\0\u337A\u33A4\0\0\u33EC\u33F0\0\u3428\u3448\u345A\u34AD\u34B1\u34CA\u34F1\0\u3616\0\0\u3633cute;\u415Bqu\xEF\u27BA\u0500;Eaceinpsy\u11ED\u32F3\u32F5\u32FF\u3302\u330B\u330F\u331F\u3326\u3329;\u6AB4\u01F0\u32FA\0\u32FC;\u6AB8on;\u4161u\xE5\u11FE\u0100;d\u11F3\u3307il;\u415Frc;\u415D\u0180Eas\u3316\u3318\u331B;\u6AB6p;\u6ABAim;\u62E9olint;\u6A13i\xED\u1204;\u4441ot\u0180;be\u3334\u1D47\u3335\u62C5;\u6A66\u0380Aacmstx\u3346\u334A\u3357\u335B\u335E\u3363\u336Drr;\u61D8r\u0100hr\u3350\u3352\xEB\u2228\u0100;o\u0A36\u0A34t\u803B\xA7\u40A7i;\u403Bwar;\u6929m\u0100in\u3369\xF0nu\xF3\xF1t;\u6736r\u0100;o\u3376\u2055\uC000\u{1D530}\u0200acoy\u3382\u3386\u3391\u33A0rp;\u666F\u0100hy\u338B\u338Fcy;\u4449;\u4448rt\u026D\u3399\0\0\u339Ci\xE4\u1464ara\xEC\u2E6F\u803B\xAD\u40AD\u0100gm\u33A8\u33B4ma\u0180;fv\u33B1\u33B2\u33B2\u43C3;\u43C2\u0400;deglnpr\u12AB\u33C5\u33C9\u33CE\u33D6\u33DE\u33E1\u33E6ot;\u6A6A\u0100;q\u12B1\u12B0\u0100;E\u33D3\u33D4\u6A9E;\u6AA0\u0100;E\u33DB\u33DC\u6A9D;\u6A9Fe;\u6246lus;\u6A24arr;\u6972ar\xF2\u113D\u0200aeit\u33F8\u3408\u340F\u3417\u0100ls\u33FD\u3404lsetm\xE9\u336Ahp;\u6A33parsl;\u69E4\u0100dl\u1463\u3414e;\u6323\u0100;e\u341C\u341D\u6AAA\u0100;s\u3422\u3423\u6AAC;\uC000\u2AAC\uFE00\u0180flp\u342E\u3433\u3442tcy;\u444C\u0100;b\u3438\u3439\u402F\u0100;a\u343E\u343F\u69C4r;\u633Ff;\uC000\u{1D564}a\u0100dr\u344D\u0402es\u0100;u\u3454\u3455\u6660it\xBB\u3455\u0180csu\u3460\u3479\u349F\u0100au\u3465\u346Fp\u0100;s\u1188\u346B;\uC000\u2293\uFE00p\u0100;s\u11B4\u3475;\uC000\u2294\uFE00u\u0100bp\u347F\u348F\u0180;es\u1197\u119C\u3486et\u0100;e\u1197\u348D\xF1\u119D\u0180;es\u11A8\u11AD\u3496et\u0100;e\u11A8\u349D\xF1\u11AE\u0180;af\u117B\u34A6\u05B0r\u0165\u34AB\u05B1\xBB\u117Car\xF2\u1148\u0200cemt\u34B9\u34BE\u34C2\u34C5r;\uC000\u{1D4C8}tm\xEE\xF1i\xEC\u3415ar\xE6\u11BE\u0100ar\u34CE\u34D5r\u0100;f\u34D4\u17BF\u6606\u0100an\u34DA\u34EDight\u0100ep\u34E3\u34EApsilo\xEE\u1EE0h\xE9\u2EAFs\xBB\u2852\u0280bcmnp\u34FB\u355E\u1209\u358B\u358E\u0480;Edemnprs\u350E\u350F\u3511\u3515\u351E\u3523\u352C\u3531\u3536\u6282;\u6AC5ot;\u6ABD\u0100;d\u11DA\u351Aot;\u6AC3ult;\u6AC1\u0100Ee\u3528\u352A;\u6ACB;\u628Alus;\u6ABFarr;\u6979\u0180eiu\u353D\u3552\u3555t\u0180;en\u350E\u3545\u354Bq\u0100;q\u11DA\u350Feq\u0100;q\u352B\u3528m;\u6AC7\u0100bp\u355A\u355C;\u6AD5;\u6AD3c\u0300;acens\u11ED\u356C\u3572\u3579\u357B\u3326ppro\xF8\u32FAurlye\xF1\u11FE\xF1\u11F3\u0180aes\u3582\u3588\u331Bppro\xF8\u331Aq\xF1\u3317g;\u666A\u0680123;Edehlmnps\u35A9\u35AC\u35AF\u121C\u35B2\u35B4\u35C0\u35C9\u35D5\u35DA\u35DF\u35E8\u35ED\u803B\xB9\u40B9\u803B\xB2\u40B2\u803B\xB3\u40B3;\u6AC6\u0100os\u35B9\u35BCt;\u6ABEub;\u6AD8\u0100;d\u1222\u35C5ot;\u6AC4s\u0100ou\u35CF\u35D2l;\u67C9b;\u6AD7arr;\u697Bult;\u6AC2\u0100Ee\u35E4\u35E6;\u6ACC;\u628Blus;\u6AC0\u0180eiu\u35F4\u3609\u360Ct\u0180;en\u121C\u35FC\u3602q\u0100;q\u1222\u35B2eq\u0100;q\u35E7\u35E4m;\u6AC8\u0100bp\u3611\u3613;\u6AD4;\u6AD6\u0180Aan\u361C\u3620\u362Drr;\u61D9r\u0100hr\u3626\u3628\xEB\u222E\u0100;o\u0A2B\u0A29war;\u692Alig\u803B\xDF\u40DF\u0BE1\u3651\u365D\u3660\u12CE\u3673\u3679\0\u367E\u36C2\0\0\0\0\0\u36DB\u3703\0\u3709\u376C\0\0\0\u3787\u0272\u3656\0\0\u365Bget;\u6316;\u43C4r\xEB\u0E5F\u0180aey\u3666\u366B\u3670ron;\u4165dil;\u4163;\u4442lrec;\u6315r;\uC000\u{1D531}\u0200eiko\u3686\u369D\u36B5\u36BC\u01F2\u368B\0\u3691e\u01004f\u1284\u1281a\u0180;sv\u3698\u3699\u369B\u43B8ym;\u43D1\u0100cn\u36A2\u36B2k\u0100as\u36A8\u36AEppro\xF8\u12C1im\xBB\u12ACs\xF0\u129E\u0100as\u36BA\u36AE\xF0\u12C1rn\u803B\xFE\u40FE\u01EC\u031F\u36C6\u22E7es\u8180\xD7;bd\u36CF\u36D0\u36D8\u40D7\u0100;a\u190F\u36D5r;\u6A31;\u6A30\u0180eps\u36E1\u36E3\u3700\xE1\u2A4D\u0200;bcf\u0486\u36EC\u36F0\u36F4ot;\u6336ir;\u6AF1\u0100;o\u36F9\u36FC\uC000\u{1D565}rk;\u6ADA\xE1\u3362rime;\u6034\u0180aip\u370F\u3712\u3764d\xE5\u1248\u0380adempst\u3721\u374D\u3740\u3751\u3757\u375C\u375Fngle\u0280;dlqr\u3730\u3731\u3736\u3740\u3742\u65B5own\xBB\u1DBBeft\u0100;e\u2800\u373E\xF1\u092E;\u625Cight\u0100;e\u32AA\u374B\xF1\u105Aot;\u65ECinus;\u6A3Alus;\u6A39b;\u69CDime;\u6A3Bezium;\u63E2\u0180cht\u3772\u377D\u3781\u0100ry\u3777\u377B;\uC000\u{1D4C9};\u4446cy;\u445Brok;\u4167\u0100io\u378B\u378Ex\xF4\u1777head\u0100lr\u3797\u37A0eftarro\xF7\u084Fightarrow\xBB\u0F5D\u0900AHabcdfghlmoprstuw\u37D0\u37D3\u37D7\u37E4\u37F0\u37FC\u380E\u381C\u3823\u3834\u3851\u385D\u386B\u38A9\u38CC\u38D2\u38EA\u38F6r\xF2\u03EDar;\u6963\u0100cr\u37DC\u37E2ute\u803B\xFA\u40FA\xF2\u1150r\u01E3\u37EA\0\u37EDy;\u445Eve;\u416D\u0100iy\u37F5\u37FArc\u803B\xFB\u40FB;\u4443\u0180abh\u3803\u3806\u380Br\xF2\u13ADlac;\u4171a\xF2\u13C3\u0100ir\u3813\u3818sht;\u697E;\uC000\u{1D532}rave\u803B\xF9\u40F9\u0161\u3827\u3831r\u0100lr\u382C\u382E\xBB\u0957\xBB\u1083lk;\u6580\u0100ct\u3839\u384D\u026F\u383F\0\0\u384Arn\u0100;e\u3845\u3846\u631Cr\xBB\u3846op;\u630Fri;\u65F8\u0100al\u3856\u385Acr;\u416B\u80BB\xA8\u0349\u0100gp\u3862\u3866on;\u4173f;\uC000\u{1D566}\u0300adhlsu\u114B\u3878\u387D\u1372\u3891\u38A0own\xE1\u13B3arpoon\u0100lr\u3888\u388Cef\xF4\u382Digh\xF4\u382Fi\u0180;hl\u3899\u389A\u389C\u43C5\xBB\u13FAon\xBB\u389Aparrows;\u61C8\u0180cit\u38B0\u38C4\u38C8\u026F\u38B6\0\0\u38C1rn\u0100;e\u38BC\u38BD\u631Dr\xBB\u38BDop;\u630Eng;\u416Fri;\u65F9cr;\uC000\u{1D4CA}\u0180dir\u38D9\u38DD\u38E2ot;\u62F0lde;\u4169i\u0100;f\u3730\u38E8\xBB\u1813\u0100am\u38EF\u38F2r\xF2\u38A8l\u803B\xFC\u40FCangle;\u69A7\u0780ABDacdeflnoprsz\u391C\u391F\u3929\u392D\u39B5\u39B8\u39BD\u39DF\u39E4\u39E8\u39F3\u39F9\u39FD\u3A01\u3A20r\xF2\u03F7ar\u0100;v\u3926\u3927\u6AE8;\u6AE9as\xE8\u03E1\u0100nr\u3932\u3937grt;\u699C\u0380eknprst\u34E3\u3946\u394B\u3952\u395D\u3964\u3996app\xE1\u2415othin\xE7\u1E96\u0180hir\u34EB\u2EC8\u3959op\xF4\u2FB5\u0100;h\u13B7\u3962\xEF\u318D\u0100iu\u3969\u396Dgm\xE1\u33B3\u0100bp\u3972\u3984setneq\u0100;q\u397D\u3980\uC000\u228A\uFE00;\uC000\u2ACB\uFE00setneq\u0100;q\u398F\u3992\uC000\u228B\uFE00;\uC000\u2ACC\uFE00\u0100hr\u399B\u399Fet\xE1\u369Ciangle\u0100lr\u39AA\u39AFeft\xBB\u0925ight\xBB\u1051y;\u4432ash\xBB\u1036\u0180elr\u39C4\u39D2\u39D7\u0180;be\u2DEA\u39CB\u39CFar;\u62BBq;\u625Alip;\u62EE\u0100bt\u39DC\u1468a\xF2\u1469r;\uC000\u{1D533}tr\xE9\u39AEsu\u0100bp\u39EF\u39F1\xBB\u0D1C\xBB\u0D59pf;\uC000\u{1D567}ro\xF0\u0EFBtr\xE9\u39B4\u0100cu\u3A06\u3A0Br;\uC000\u{1D4CB}\u0100bp\u3A10\u3A18n\u0100Ee\u3980\u3A16\xBB\u397En\u0100Ee\u3992\u3A1E\xBB\u3990igzag;\u699A\u0380cefoprs\u3A36\u3A3B\u3A56\u3A5B\u3A54\u3A61\u3A6Airc;\u4175\u0100di\u3A40\u3A51\u0100bg\u3A45\u3A49ar;\u6A5Fe\u0100;q\u15FA\u3A4F;\u6259erp;\u6118r;\uC000\u{1D534}pf;\uC000\u{1D568}\u0100;e\u1479\u3A66at\xE8\u1479cr;\uC000\u{1D4CC}\u0AE3\u178E\u3A87\0\u3A8B\0\u3A90\u3A9B\0\0\u3A9D\u3AA8\u3AAB\u3AAF\0\0\u3AC3\u3ACE\0\u3AD8\u17DC\u17DFtr\xE9\u17D1r;\uC000\u{1D535}\u0100Aa\u3A94\u3A97r\xF2\u03C3r\xF2\u09F6;\u43BE\u0100Aa\u3AA1\u3AA4r\xF2\u03B8r\xF2\u09EBa\xF0\u2713is;\u62FB\u0180dpt\u17A4\u3AB5\u3ABE\u0100fl\u3ABA\u17A9;\uC000\u{1D569}im\xE5\u17B2\u0100Aa\u3AC7\u3ACAr\xF2\u03CEr\xF2\u0A01\u0100cq\u3AD2\u17B8r;\uC000\u{1D4CD}\u0100pt\u17D6\u3ADCr\xE9\u17D4\u0400acefiosu\u3AF0\u3AFD\u3B08\u3B0C\u3B11\u3B15\u3B1B\u3B21c\u0100uy\u3AF6\u3AFBte\u803B\xFD\u40FD;\u444F\u0100iy\u3B02\u3B06rc;\u4177;\u444Bn\u803B\xA5\u40A5r;\uC000\u{1D536}cy;\u4457pf;\uC000\u{1D56A}cr;\uC000\u{1D4CE}\u0100cm\u3B26\u3B29y;\u444El\u803B\xFF\u40FF\u0500acdefhiosw\u3B42\u3B48\u3B54\u3B58\u3B64\u3B69\u3B6D\u3B74\u3B7A\u3B80cute;\u417A\u0100ay\u3B4D\u3B52ron;\u417E;\u4437ot;\u417C\u0100et\u3B5D\u3B61tr\xE6\u155Fa;\u43B6r;\uC000\u{1D537}cy;\u4436grarr;\u61DDpf;\uC000\u{1D56B}cr;\uC000\u{1D4CF}\u0100jn\u3B85\u3B87;\u600Dj;\u600C'.split("").map(e=>e.charCodeAt(0)));var me,Lt=new Map([[0,65533],[128,8364],[130,8218],[131,402],[132,8222],[133,8230],[134,8224],[135,8225],[136,710],[137,8240],[138,352],[139,8249],[140,338],[142,381],[145,8216],[146,8217],[147,8220],[148,8221],[149,8226],[150,8211],[151,8212],[152,732],[153,8482],[154,353],[155,8250],[156,339],[158,382],[159,376]]),ge=(me=String.fromCodePoint)!==null&&me!==void 0?me:function(e){let t="";return e>65535&&(e-=65536,t+=String.fromCharCode(e>>>10&1023|55296),e=56320|e&1023),t+=String.fromCharCode(e),t};function _e(e){var t;return e>=55296&&e<=57343||e>1114111?65533:(t=Lt.get(e))!==null&&t!==void 0?t:e}var N;(function(e){e[e.NUM=35]="NUM",e[e.SEMI=59]="SEMI",e[e.EQUALS=61]="EQUALS",e[e.ZERO=48]="ZERO",e[e.NINE=57]="NINE",e[e.LOWER_A=97]="LOWER_A",e[e.LOWER_F=102]="LOWER_F",e[e.LOWER_X=120]="LOWER_X",e[e.LOWER_Z=122]="LOWER_Z",e[e.UPPER_A=65]="UPPER_A",e[e.UPPER_F=70]="UPPER_F",e[e.UPPER_Z=90]="UPPER_Z"})(N||(N={}));var Dt=32,M;(function(e){e[e.VALUE_LENGTH=49152]="VALUE_LENGTH",e[e.BRANCH_LENGTH=16256]="BRANCH_LENGTH",e[e.JUMP_TABLE=127]="JUMP_TABLE"})(M||(M={}));function be(e){return e>=N.ZERO&&e<=N.NINE}function gt(e){return e>=N.UPPER_A&&e<=N.UPPER_F||e>=N.LOWER_A&&e<=N.LOWER_F}function Pt(e){return e>=N.UPPER_A&&e<=N.UPPER_Z||e>=N.LOWER_A&&e<=N.LOWER_Z||be(e)}function Mt(e){return e===N.EQUALS||Pt(e)}var A;(function(e){e[e.EntityStart=0]="EntityStart",e[e.NumericStart=1]="NumericStart",e[e.NumericDecimal=2]="NumericDecimal",e[e.NumericHex=3]="NumericHex",e[e.NamedEntity=4]="NamedEntity"})(A||(A={}));var D;(function(e){e[e.Legacy=0]="Legacy",e[e.Strict=1]="Strict",e[e.Attribute=2]="Attribute"})(D||(D={}));var ue=class{constructor(t,a,r){this.decodeTree=t,this.emitCodePoint=a,this.errors=r,this.state=A.EntityStart,this.consumed=1,this.result=0,this.treeIndex=0,this.excess=1,this.decodeMode=D.Strict}startEntity(t){this.decodeMode=t,this.state=A.EntityStart,this.result=0,this.treeIndex=0,this.excess=1,this.consumed=1}write(t,a){switch(this.state){case A.EntityStart:return t.charCodeAt(a)===N.NUM?(this.state=A.NumericStart,this.consumed+=1,this.stateNumericStart(t,a+1)):(this.state=A.NamedEntity,this.stateNamedEntity(t,a));case A.NumericStart:return this.stateNumericStart(t,a);case A.NumericDecimal:return this.stateNumericDecimal(t,a);case A.NumericHex:return this.stateNumericHex(t,a);case A.NamedEntity:return this.stateNamedEntity(t,a)}}stateNumericStart(t,a){return a>=t.length?-1:(t.charCodeAt(a)|Dt)===N.LOWER_X?(this.state=A.NumericHex,this.consumed+=1,this.stateNumericHex(t,a+1)):(this.state=A.NumericDecimal,this.stateNumericDecimal(t,a))}addToNumericResult(t,a,r,o){if(a!==r){let h=r-a;this.result=this.result*Math.pow(o,h)+Number.parseInt(t.substr(a,h),o),this.consumed+=h}}stateNumericHex(t,a){let r=a;for(;a<t.length;){let o=t.charCodeAt(a);if(be(o)||gt(o))a+=1;else return this.addToNumericResult(t,r,a,16),this.emitNumericEntity(o,3)}return this.addToNumericResult(t,r,a,16),-1}stateNumericDecimal(t,a){let r=a;for(;a<t.length;){let o=t.charCodeAt(a);if(be(o))a+=1;else return this.addToNumericResult(t,r,a,10),this.emitNumericEntity(o,2)}return this.addToNumericResult(t,r,a,10),-1}emitNumericEntity(t,a){var r;if(this.consumed<=a)return(r=this.errors)===null||r===void 0||r.absenceOfDigitsInNumericCharacterReference(this.consumed),0;if(t===N.SEMI)this.consumed+=1;else if(this.decodeMode===D.Strict)return 0;return this.emitCodePoint(_e(this.result),this.consumed),this.errors&&(t!==N.SEMI&&this.errors.missingSemicolonAfterCharacterReference(),this.errors.validateNumericCharacterReference(this.result)),this.consumed}stateNamedEntity(t,a){let{decodeTree:r}=this,o=r[this.treeIndex],h=(o&M.VALUE_LENGTH)>>14;for(;a<t.length;a++,this.excess++){let l=t.charCodeAt(a);if(this.treeIndex=xt(r,o,this.treeIndex+Math.max(1,h),l),this.treeIndex<0)return this.result===0||this.decodeMode===D.Attribute&&(h===0||Mt(l))?0:this.emitNotTerminatedNamedEntity();if(o=r[this.treeIndex],h=(o&M.VALUE_LENGTH)>>14,h!==0){if(l===N.SEMI)return this.emitNamedEntityData(this.treeIndex,h,this.consumed+this.excess);this.decodeMode!==D.Strict&&(this.result=this.treeIndex,this.consumed+=this.excess,this.excess=0)}}return-1}emitNotTerminatedNamedEntity(){var t;let{result:a,decodeTree:r}=this,o=(r[a]&M.VALUE_LENGTH)>>14;return this.emitNamedEntityData(a,o,this.consumed),(t=this.errors)===null||t===void 0||t.missingSemicolonAfterCharacterReference(),this.consumed}emitNamedEntityData(t,a,r){let{decodeTree:o}=this;return this.emitCodePoint(a===1?o[t]&~M.VALUE_LENGTH:o[t+1],r),a===3&&this.emitCodePoint(o[t+2],r),r}end(){var t;switch(this.state){case A.NamedEntity:return this.result!==0&&(this.decodeMode!==D.Attribute||this.result===this.treeIndex)?this.emitNotTerminatedNamedEntity():0;case A.NumericDecimal:return this.emitNumericEntity(0,2);case A.NumericHex:return this.emitNumericEntity(0,3);case A.NumericStart:return(t=this.errors)===null||t===void 0||t.absenceOfDigitsInNumericCharacterReference(this.consumed),0;case A.EntityStart:return 0}}};function xt(e,t,a,r){let o=(t&M.BRANCH_LENGTH)>>7,h=t&M.JUMP_TABLE;if(o===0)return h!==0&&r===h?a:-1;if(h){let b=r-h;return b<0||b>=o?-1:e[a+b]-1}let l=a,_=l+o-1;for(;l<=_;){let b=l+_>>>1,g=e[b];if(g<r)l=b+1;else if(g>r)_=b-1;else return e[b+o]}return-1}var E;(function(e){e.HTML="http://www.w3.org/1999/xhtml",e.MATHML="http://www.w3.org/1998/Math/MathML",e.SVG="http://www.w3.org/2000/svg",e.XLINK="http://www.w3.org/1999/xlink",e.XML="http://www.w3.org/XML/1998/namespace",e.XMLNS="http://www.w3.org/2000/xmlns/"})(E||(E={}));var P;(function(e){e.TYPE="type",e.ACTION="action",e.ENCODING="encoding",e.PROMPT="prompt",e.NAME="name",e.COLOR="color",e.FACE="face",e.SIZE="size"})(P||(P={}));var S;(function(e){e.NO_QUIRKS="no-quirks",e.QUIRKS="quirks",e.LIMITED_QUIRKS="limited-quirks"})(S||(S={}));var c;(function(e){e.A="a",e.ADDRESS="address",e.ANNOTATION_XML="annotation-xml",e.APPLET="applet",e.AREA="area",e.ARTICLE="article",e.ASIDE="aside",e.B="b",e.BASE="base",e.BASEFONT="basefont",e.BGSOUND="bgsound",e.BIG="big",e.BLOCKQUOTE="blockquote",e.BODY="body",e.BR="br",e.BUTTON="button",e.CAPTION="caption",e.CENTER="center",e.CODE="code",e.COL="col",e.COLGROUP="colgroup",e.DD="dd",e.DESC="desc",e.DETAILS="details",e.DIALOG="dialog",e.DIR="dir",e.DIV="div",e.DL="dl",e.DT="dt",e.EM="em",e.EMBED="embed",e.FIELDSET="fieldset",e.FIGCAPTION="figcaption",e.FIGURE="figure",e.FONT="font",e.FOOTER="footer",e.FOREIGN_OBJECT="foreignObject",e.FORM="form",e.FRAME="frame",e.FRAMESET="frameset",e.H1="h1",e.H2="h2",e.H3="h3",e.H4="h4",e.H5="h5",e.H6="h6",e.HEAD="head",e.HEADER="header",e.HGROUP="hgroup",e.HR="hr",e.HTML="html",e.I="i",e.IMG="img",e.IMAGE="image",e.INPUT="input",e.IFRAME="iframe",e.KEYGEN="keygen",e.LABEL="label",e.LI="li",e.LINK="link",e.LISTING="listing",e.MAIN="main",e.MALIGNMARK="malignmark",e.MARQUEE="marquee",e.MATH="math",e.MENU="menu",e.META="meta",e.MGLYPH="mglyph",e.MI="mi",e.MO="mo",e.MN="mn",e.MS="ms",e.MTEXT="mtext",e.NAV="nav",e.NOBR="nobr",e.NOFRAMES="noframes",e.NOEMBED="noembed",e.NOSCRIPT="noscript",e.OBJECT="object",e.OL="ol",e.OPTGROUP="optgroup",e.OPTION="option",e.P="p",e.PARAM="param",e.PLAINTEXT="plaintext",e.PRE="pre",e.RB="rb",e.RP="rp",e.RT="rt",e.RTC="rtc",e.RUBY="ruby",e.S="s",e.SCRIPT="script",e.SEARCH="search",e.SECTION="section",e.SELECT="select",e.SOURCE="source",e.SMALL="small",e.SPAN="span",e.STRIKE="strike",e.STRONG="strong",e.STYLE="style",e.SUB="sub",e.SUMMARY="summary",e.SUP="sup",e.TABLE="table",e.TBODY="tbody",e.TEMPLATE="template",e.TEXTAREA="textarea",e.TFOOT="tfoot",e.TD="td",e.TH="th",e.THEAD="thead",e.TITLE="title",e.TR="tr",e.TRACK="track",e.TT="tt",e.U="u",e.UL="ul",e.SVG="svg",e.VAR="var",e.WBR="wbr",e.XMP="xmp"})(c||(c={}));var u;(function(e){e[e.UNKNOWN=0]="UNKNOWN",e[e.A=1]="A",e[e.ADDRESS=2]="ADDRESS",e[e.ANNOTATION_XML=3]="ANNOTATION_XML",e[e.APPLET=4]="APPLET",e[e.AREA=5]="AREA",e[e.ARTICLE=6]="ARTICLE",e[e.ASIDE=7]="ASIDE",e[e.B=8]="B",e[e.BASE=9]="BASE",e[e.BASEFONT=10]="BASEFONT",e[e.BGSOUND=11]="BGSOUND",e[e.BIG=12]="BIG",e[e.BLOCKQUOTE=13]="BLOCKQUOTE",e[e.BODY=14]="BODY",e[e.BR=15]="BR",e[e.BUTTON=16]="BUTTON",e[e.CAPTION=17]="CAPTION",e[e.CENTER=18]="CENTER",e[e.CODE=19]="CODE",e[e.COL=20]="COL",e[e.COLGROUP=21]="COLGROUP",e[e.DD=22]="DD",e[e.DESC=23]="DESC",e[e.DETAILS=24]="DETAILS",e[e.DIALOG=25]="DIALOG",e[e.DIR=26]="DIR",e[e.DIV=27]="DIV",e[e.DL=28]="DL",e[e.DT=29]="DT",e[e.EM=30]="EM",e[e.EMBED=31]="EMBED",e[e.FIELDSET=32]="FIELDSET",e[e.FIGCAPTION=33]="FIGCAPTION",e[e.FIGURE=34]="FIGURE",e[e.FONT=35]="FONT",e[e.FOOTER=36]="FOOTER",e[e.FOREIGN_OBJECT=37]="FOREIGN_OBJECT",e[e.FORM=38]="FORM",e[e.FRAME=39]="FRAME",e[e.FRAMESET=40]="FRAMESET",e[e.H1=41]="H1",e[e.H2=42]="H2",e[e.H3=43]="H3",e[e.H4=44]="H4",e[e.H5=45]="H5",e[e.H6=46]="H6",e[e.HEAD=47]="HEAD",e[e.HEADER=48]="HEADER",e[e.HGROUP=49]="HGROUP",e[e.HR=50]="HR",e[e.HTML=51]="HTML",e[e.I=52]="I",e[e.IMG=53]="IMG",e[e.IMAGE=54]="IMAGE",e[e.INPUT=55]="INPUT",e[e.IFRAME=56]="IFRAME",e[e.KEYGEN=57]="KEYGEN",e[e.LABEL=58]="LABEL",e[e.LI=59]="LI",e[e.LINK=60]="LINK",e[e.LISTING=61]="LISTING",e[e.MAIN=62]="MAIN",e[e.MALIGNMARK=63]="MALIGNMARK",e[e.MARQUEE=64]="MARQUEE",e[e.MATH=65]="MATH",e[e.MENU=66]="MENU",e[e.META=67]="META",e[e.MGLYPH=68]="MGLYPH",e[e.MI=69]="MI",e[e.MO=70]="MO",e[e.MN=71]="MN",e[e.MS=72]="MS",e[e.MTEXT=73]="MTEXT",e[e.NAV=74]="NAV",e[e.NOBR=75]="NOBR",e[e.NOFRAMES=76]="NOFRAMES",e[e.NOEMBED=77]="NOEMBED",e[e.NOSCRIPT=78]="NOSCRIPT",e[e.OBJECT=79]="OBJECT",e[e.OL=80]="OL",e[e.OPTGROUP=81]="OPTGROUP",e[e.OPTION=82]="OPTION",e[e.P=83]="P",e[e.PARAM=84]="PARAM",e[e.PLAINTEXT=85]="PLAINTEXT",e[e.PRE=86]="PRE",e[e.RB=87]="RB",e[e.RP=88]="RP",e[e.RT=89]="RT",e[e.RTC=90]="RTC",e[e.RUBY=91]="RUBY",e[e.S=92]="S",e[e.SCRIPT=93]="SCRIPT",e[e.SEARCH=94]="SEARCH",e[e.SECTION=95]="SECTION",e[e.SELECT=96]="SELECT",e[e.SOURCE=97]="SOURCE",e[e.SMALL=98]="SMALL",e[e.SPAN=99]="SPAN",e[e.STRIKE=100]="STRIKE",e[e.STRONG=101]="STRONG",e[e.STYLE=102]="STYLE",e[e.SUB=103]="SUB",e[e.SUMMARY=104]="SUMMARY",e[e.SUP=105]="SUP",e[e.TABLE=106]="TABLE",e[e.TBODY=107]="TBODY",e[e.TEMPLATE=108]="TEMPLATE",e[e.TEXTAREA=109]="TEXTAREA",e[e.TFOOT=110]="TFOOT",e[e.TD=111]="TD",e[e.TH=112]="TH",e[e.THEAD=113]="THEAD",e[e.TITLE=114]="TITLE",e[e.TR=115]="TR",e[e.TRACK=116]="TRACK",e[e.TT=117]="TT",e[e.U=118]="U",e[e.UL=119]="UL",e[e.SVG=120]="SVG",e[e.VAR=121]="VAR",e[e.WBR=122]="WBR",e[e.XMP=123]="XMP"})(u||(u={}));var Bt=new Map([[c.A,u.A],[c.ADDRESS,u.ADDRESS],[c.ANNOTATION_XML,u.ANNOTATION_XML],[c.APPLET,u.APPLET],[c.AREA,u.AREA],[c.ARTICLE,u.ARTICLE],[c.ASIDE,u.ASIDE],[c.B,u.B],[c.BASE,u.BASE],[c.BASEFONT,u.BASEFONT],[c.BGSOUND,u.BGSOUND],[c.BIG,u.BIG],[c.BLOCKQUOTE,u.BLOCKQUOTE],[c.BODY,u.BODY],[c.BR,u.BR],[c.BUTTON,u.BUTTON],[c.CAPTION,u.CAPTION],[c.CENTER,u.CENTER],[c.CODE,u.CODE],[c.COL,u.COL],[c.COLGROUP,u.COLGROUP],[c.DD,u.DD],[c.DESC,u.DESC],[c.DETAILS,u.DETAILS],[c.DIALOG,u.DIALOG],[c.DIR,u.DIR],[c.DIV,u.DIV],[c.DL,u.DL],[c.DT,u.DT],[c.EM,u.EM],[c.EMBED,u.EMBED],[c.FIELDSET,u.FIELDSET],[c.FIGCAPTION,u.FIGCAPTION],[c.FIGURE,u.FIGURE],[c.FONT,u.FONT],[c.FOOTER,u.FOOTER],[c.FOREIGN_OBJECT,u.FOREIGN_OBJECT],[c.FORM,u.FORM],[c.FRAME,u.FRAME],[c.FRAMESET,u.FRAMESET],[c.H1,u.H1],[c.H2,u.H2],[c.H3,u.H3],[c.H4,u.H4],[c.H5,u.H5],[c.H6,u.H6],[c.HEAD,u.HEAD],[c.HEADER,u.HEADER],[c.HGROUP,u.HGROUP],[c.HR,u.HR],[c.HTML,u.HTML],[c.I,u.I],[c.IMG,u.IMG],[c.IMAGE,u.IMAGE],[c.INPUT,u.INPUT],[c.IFRAME,u.IFRAME],[c.KEYGEN,u.KEYGEN],[c.LABEL,u.LABEL],[c.LI,u.LI],[c.LINK,u.LINK],[c.LISTING,u.LISTING],[c.MAIN,u.MAIN],[c.MALIGNMARK,u.MALIGNMARK],[c.MARQUEE,u.MARQUEE],[c.MATH,u.MATH],[c.MENU,u.MENU],[c.META,u.META],[c.MGLYPH,u.MGLYPH],[c.MI,u.MI],[c.MO,u.MO],[c.MN,u.MN],[c.MS,u.MS],[c.MTEXT,u.MTEXT],[c.NAV,u.NAV],[c.NOBR,u.NOBR],[c.NOFRAMES,u.NOFRAMES],[c.NOEMBED,u.NOEMBED],[c.NOSCRIPT,u.NOSCRIPT],[c.OBJECT,u.OBJECT],[c.OL,u.OL],[c.OPTGROUP,u.OPTGROUP],[c.OPTION,u.OPTION],[c.P,u.P],[c.PARAM,u.PARAM],[c.PLAINTEXT,u.PLAINTEXT],[c.PRE,u.PRE],[c.RB,u.RB],[c.RP,u.RP],[c.RT,u.RT],[c.RTC,u.RTC],[c.RUBY,u.RUBY],[c.S,u.S],[c.SCRIPT,u.SCRIPT],[c.SEARCH,u.SEARCH],[c.SECTION,u.SECTION],[c.SELECT,u.SELECT],[c.SOURCE,u.SOURCE],[c.SMALL,u.SMALL],[c.SPAN,u.SPAN],[c.STRIKE,u.STRIKE],[c.STRONG,u.STRONG],[c.STYLE,u.STYLE],[c.SUB,u.SUB],[c.SUMMARY,u.SUMMARY],[c.SUP,u.SUP],[c.TABLE,u.TABLE],[c.TBODY,u.TBODY],[c.TEMPLATE,u.TEMPLATE],[c.TEXTAREA,u.TEXTAREA],[c.TFOOT,u.TFOOT],[c.TD,u.TD],[c.TH,u.TH],[c.THEAD,u.THEAD],[c.TITLE,u.TITLE],[c.TR,u.TR],[c.TRACK,u.TRACK],[c.TT,u.TT],[c.U,u.U],[c.UL,u.UL],[c.SVG,u.SVG],[c.VAR,u.VAR],[c.WBR,u.WBR],[c.XMP,u.XMP]]);function B(e){var t;return(t=Bt.get(e))!==null&&t!==void 0?t:u.UNKNOWN}var T=u,Pe={[E.HTML]:new Set([T.ADDRESS,T.APPLET,T.AREA,T.ARTICLE,T.ASIDE,T.BASE,T.BASEFONT,T.BGSOUND,T.BLOCKQUOTE,T.BODY,T.BR,T.BUTTON,T.CAPTION,T.CENTER,T.COL,T.COLGROUP,T.DD,T.DETAILS,T.DIR,T.DIV,T.DL,T.DT,T.EMBED,T.FIELDSET,T.FIGCAPTION,T.FIGURE,T.FOOTER,T.FORM,T.FRAME,T.FRAMESET,T.H1,T.H2,T.H3,T.H4,T.H5,T.H6,T.HEAD,T.HEADER,T.HGROUP,T.HR,T.HTML,T.IFRAME,T.IMG,T.INPUT,T.LI,T.LINK,T.LISTING,T.MAIN,T.MARQUEE,T.MENU,T.META,T.NAV,T.NOEMBED,T.NOFRAMES,T.NOSCRIPT,T.OBJECT,T.OL,T.P,T.PARAM,T.PLAINTEXT,T.PRE,T.SCRIPT,T.SECTION,T.SELECT,T.SOURCE,T.STYLE,T.SUMMARY,T.TABLE,T.TBODY,T.TD,T.TEMPLATE,T.TEXTAREA,T.TFOOT,T.TH,T.THEAD,T.TITLE,T.TR,T.TRACK,T.UL,T.WBR,T.XMP]),[E.MATHML]:new Set([T.MI,T.MO,T.MN,T.MS,T.MTEXT,T.ANNOTATION_XML]),[E.SVG]:new Set([T.TITLE,T.FOREIGN_OBJECT,T.DESC]),[E.XLINK]:new Set,[E.XML]:new Set,[E.XMLNS]:new Set},U=new Set([T.H1,T.H2,T.H3,T.H4,T.H5,T.H6]),as=new Set([c.STYLE,c.SCRIPT,c.XMP,c.IFRAME,c.NOEMBED,c.NOFRAMES,c.PLAINTEXT]);var i;(function(e){e[e.DATA=0]="DATA",e[e.RCDATA=1]="RCDATA",e[e.RAWTEXT=2]="RAWTEXT",e[e.SCRIPT_DATA=3]="SCRIPT_DATA",e[e.PLAINTEXT=4]="PLAINTEXT",e[e.TAG_OPEN=5]="TAG_OPEN",e[e.END_TAG_OPEN=6]="END_TAG_OPEN",e[e.TAG_NAME=7]="TAG_NAME",e[e.RCDATA_LESS_THAN_SIGN=8]="RCDATA_LESS_THAN_SIGN",e[e.RCDATA_END_TAG_OPEN=9]="RCDATA_END_TAG_OPEN",e[e.RCDATA_END_TAG_NAME=10]="RCDATA_END_TAG_NAME",e[e.RAWTEXT_LESS_THAN_SIGN=11]="RAWTEXT_LESS_THAN_SIGN",e[e.RAWTEXT_END_TAG_OPEN=12]="RAWTEXT_END_TAG_OPEN",e[e.RAWTEXT_END_TAG_NAME=13]="RAWTEXT_END_TAG_NAME",e[e.SCRIPT_DATA_LESS_THAN_SIGN=14]="SCRIPT_DATA_LESS_THAN_SIGN",e[e.SCRIPT_DATA_END_TAG_OPEN=15]="SCRIPT_DATA_END_TAG_OPEN",e[e.SCRIPT_DATA_END_TAG_NAME=16]="SCRIPT_DATA_END_TAG_NAME",e[e.SCRIPT_DATA_ESCAPE_START=17]="SCRIPT_DATA_ESCAPE_START",e[e.SCRIPT_DATA_ESCAPE_START_DASH=18]="SCRIPT_DATA_ESCAPE_START_DASH",e[e.SCRIPT_DATA_ESCAPED=19]="SCRIPT_DATA_ESCAPED",e[e.SCRIPT_DATA_ESCAPED_DASH=20]="SCRIPT_DATA_ESCAPED_DASH",e[e.SCRIPT_DATA_ESCAPED_DASH_DASH=21]="SCRIPT_DATA_ESCAPED_DASH_DASH",e[e.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN=22]="SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN",e[e.SCRIPT_DATA_ESCAPED_END_TAG_OPEN=23]="SCRIPT_DATA_ESCAPED_END_TAG_OPEN",e[e.SCRIPT_DATA_ESCAPED_END_TAG_NAME=24]="SCRIPT_DATA_ESCAPED_END_TAG_NAME",e[e.SCRIPT_DATA_DOUBLE_ESCAPE_START=25]="SCRIPT_DATA_DOUBLE_ESCAPE_START",e[e.SCRIPT_DATA_DOUBLE_ESCAPED=26]="SCRIPT_DATA_DOUBLE_ESCAPED",e[e.SCRIPT_DATA_DOUBLE_ESCAPED_DASH=27]="SCRIPT_DATA_DOUBLE_ESCAPED_DASH",e[e.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH=28]="SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH",e[e.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN=29]="SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN",e[e.SCRIPT_DATA_DOUBLE_ESCAPE_END=30]="SCRIPT_DATA_DOUBLE_ESCAPE_END",e[e.BEFORE_ATTRIBUTE_NAME=31]="BEFORE_ATTRIBUTE_NAME",e[e.ATTRIBUTE_NAME=32]="ATTRIBUTE_NAME",e[e.AFTER_ATTRIBUTE_NAME=33]="AFTER_ATTRIBUTE_NAME",e[e.BEFORE_ATTRIBUTE_VALUE=34]="BEFORE_ATTRIBUTE_VALUE",e[e.ATTRIBUTE_VALUE_DOUBLE_QUOTED=35]="ATTRIBUTE_VALUE_DOUBLE_QUOTED",e[e.ATTRIBUTE_VALUE_SINGLE_QUOTED=36]="ATTRIBUTE_VALUE_SINGLE_QUOTED",e[e.ATTRIBUTE_VALUE_UNQUOTED=37]="ATTRIBUTE_VALUE_UNQUOTED",e[e.AFTER_ATTRIBUTE_VALUE_QUOTED=38]="AFTER_ATTRIBUTE_VALUE_QUOTED",e[e.SELF_CLOSING_START_TAG=39]="SELF_CLOSING_START_TAG",e[e.BOGUS_COMMENT=40]="BOGUS_COMMENT",e[e.MARKUP_DECLARATION_OPEN=41]="MARKUP_DECLARATION_OPEN",e[e.COMMENT_START=42]="COMMENT_START",e[e.COMMENT_START_DASH=43]="COMMENT_START_DASH",e[e.COMMENT=44]="COMMENT",e[e.COMMENT_LESS_THAN_SIGN=45]="COMMENT_LESS_THAN_SIGN",e[e.COMMENT_LESS_THAN_SIGN_BANG=46]="COMMENT_LESS_THAN_SIGN_BANG",e[e.COMMENT_LESS_THAN_SIGN_BANG_DASH=47]="COMMENT_LESS_THAN_SIGN_BANG_DASH",e[e.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH=48]="COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH",e[e.COMMENT_END_DASH=49]="COMMENT_END_DASH",e[e.COMMENT_END=50]="COMMENT_END",e[e.COMMENT_END_BANG=51]="COMMENT_END_BANG",e[e.DOCTYPE=52]="DOCTYPE",e[e.BEFORE_DOCTYPE_NAME=53]="BEFORE_DOCTYPE_NAME",e[e.DOCTYPE_NAME=54]="DOCTYPE_NAME",e[e.AFTER_DOCTYPE_NAME=55]="AFTER_DOCTYPE_NAME",e[e.AFTER_DOCTYPE_PUBLIC_KEYWORD=56]="AFTER_DOCTYPE_PUBLIC_KEYWORD",e[e.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER=57]="BEFORE_DOCTYPE_PUBLIC_IDENTIFIER",e[e.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED=58]="DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED",e[e.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED=59]="DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED",e[e.AFTER_DOCTYPE_PUBLIC_IDENTIFIER=60]="AFTER_DOCTYPE_PUBLIC_IDENTIFIER",e[e.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS=61]="BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS",e[e.AFTER_DOCTYPE_SYSTEM_KEYWORD=62]="AFTER_DOCTYPE_SYSTEM_KEYWORD",e[e.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER=63]="BEFORE_DOCTYPE_SYSTEM_IDENTIFIER",e[e.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED=64]="DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED",e[e.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED=65]="DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED",e[e.AFTER_DOCTYPE_SYSTEM_IDENTIFIER=66]="AFTER_DOCTYPE_SYSTEM_IDENTIFIER",e[e.BOGUS_DOCTYPE=67]="BOGUS_DOCTYPE",e[e.CDATA_SECTION=68]="CDATA_SECTION",e[e.CDATA_SECTION_BRACKET=69]="CDATA_SECTION_BRACKET",e[e.CDATA_SECTION_END=70]="CDATA_SECTION_END",e[e.CHARACTER_REFERENCE=71]="CHARACTER_REFERENCE",e[e.AMBIGUOUS_AMPERSAND=72]="AMBIGUOUS_AMPERSAND"})(i||(i={}));var I={DATA:i.DATA,RCDATA:i.RCDATA,RAWTEXT:i.RAWTEXT,SCRIPT_DATA:i.SCRIPT_DATA,PLAINTEXT:i.PLAINTEXT,CDATA_SECTION:i.CDATA_SECTION};function kt(e){return e>=s.DIGIT_0&&e<=s.DIGIT_9}function F(e){return e>=s.LATIN_CAPITAL_A&&e<=s.LATIN_CAPITAL_Z}function Ut(e){return e>=s.LATIN_SMALL_A&&e<=s.LATIN_SMALL_Z}function x(e){return Ut(e)||F(e)}function Me(e){return x(e)||kt(e)}function ae(e){return e+32}function Be(e){return e===s.SPACE||e===s.LINE_FEED||e===s.TABULATION||e===s.FORM_FEED}function xe(e){return Be(e)||e===s.SOLIDUS||e===s.GREATER_THAN_SIGN}function Ft(e){return e===s.NULL?d.nullCharacterReference:e>1114111?d.characterReferenceOutsideUnicodeRange:j(e)?d.surrogateCharacterReference:$(e)?d.noncharacterCharacterReference:J(e)||e===s.CARRIAGE_RETURN?d.controlCharacterReference:null}var y=class{constructor(t,a){this.options=t,this.handler=a,this.paused=!1,this.inLoop=!1,this.inForeignNode=!1,this.lastStartTagName="",this.active=!1,this.state=i.DATA,this.returnState=i.DATA,this.entityStartPos=0,this.consumedAfterSnapshot=-1,this.currentCharacterToken=null,this.currentToken=null,this.currentAttr={name:"",value:""},this.preprocessor=new Z(a),this.currentLocation=this.getCurrentLocation(-1),this.entityDecoder=new ue(te,(r,o)=>{this.preprocessor.pos=this.entityStartPos+o-1,this._flushCodePointConsumedAsCharacterReference(r)},a.onParseError?{missingSemicolonAfterCharacterReference:()=>{this._err(d.missingSemicolonAfterCharacterReference,1)},absenceOfDigitsInNumericCharacterReference:r=>{this._err(d.absenceOfDigitsInNumericCharacterReference,this.entityStartPos-this.preprocessor.pos+r)},validateNumericCharacterReference:r=>{let o=Ft(r);o&&this._err(o,1)}}:void 0)}_err(t,a=0){var r,o;(o=(r=this.handler).onParseError)===null||o===void 0||o.call(r,this.preprocessor.getError(t,a))}getCurrentLocation(t){return this.options.sourceCodeLocationInfo?{startLine:this.preprocessor.line,startCol:this.preprocessor.col-t,startOffset:this.preprocessor.offset-t,endLine:-1,endCol:-1,endOffset:-1}:null}_runParsingLoop(){if(!this.inLoop){for(this.inLoop=!0;this.active&&!this.paused;){this.consumedAfterSnapshot=0;let t=this._consume();this._ensureHibernation()||this._callState(t)}this.inLoop=!1}}pause(){this.paused=!0}resume(t){if(!this.paused)throw new Error("Parser was already resumed");this.paused=!1,!this.inLoop&&(this._runParsingLoop(),this.paused||t?.())}write(t,a,r){this.active=!0,this.preprocessor.write(t,a),this._runParsingLoop(),this.paused||r?.()}insertHtmlAtCurrentPos(t){this.active=!0,this.preprocessor.insertHtmlAtCurrentPos(t),this._runParsingLoop()}_ensureHibernation(){return this.preprocessor.endOfChunkHit?(this.preprocessor.retreat(this.consumedAfterSnapshot),this.consumedAfterSnapshot=0,this.active=!1,!0):!1}_consume(){return this.consumedAfterSnapshot++,this.preprocessor.advance()}_advanceBy(t){this.consumedAfterSnapshot+=t;for(let a=0;a<t;a++)this.preprocessor.advance()}_consumeSequenceIfMatch(t,a){return this.preprocessor.startsWith(t,a)?(this._advanceBy(t.length-1),!0):!1}_createStartTagToken(){this.currentToken={type:f.START_TAG,tagName:"",tagID:u.UNKNOWN,selfClosing:!1,ackSelfClosing:!1,attrs:[],location:this.getCurrentLocation(1)}}_createEndTagToken(){this.currentToken={type:f.END_TAG,tagName:"",tagID:u.UNKNOWN,selfClosing:!1,ackSelfClosing:!1,attrs:[],location:this.getCurrentLocation(2)}}_createCommentToken(t){this.currentToken={type:f.COMMENT,data:"",location:this.getCurrentLocation(t)}}_createDoctypeToken(t){this.currentToken={type:f.DOCTYPE,name:t,forceQuirks:!1,publicId:null,systemId:null,location:this.currentLocation}}_createCharacterToken(t,a){this.currentCharacterToken={type:t,chars:a,location:this.currentLocation}}_createAttr(t){this.currentAttr={name:t,value:""},this.currentLocation=this.getCurrentLocation(0)}_leaveAttrName(){var t,a;let r=this.currentToken;if(ee(r,this.currentAttr.name)===null){if(r.attrs.push(this.currentAttr),r.location&&this.currentLocation){let o=(t=(a=r.location).attrs)!==null&&t!==void 0?t:a.attrs=Object.create(null);o[this.currentAttr.name]=this.currentLocation,this._leaveAttrValue()}}else this._err(d.duplicateAttribute)}_leaveAttrValue(){this.currentLocation&&(this.currentLocation.endLine=this.preprocessor.line,this.currentLocation.endCol=this.preprocessor.col,this.currentLocation.endOffset=this.preprocessor.offset)}prepareToken(t){this._emitCurrentCharacterToken(t.location),this.currentToken=null,t.location&&(t.location.endLine=this.preprocessor.line,t.location.endCol=this.preprocessor.col+1,t.location.endOffset=this.preprocessor.offset+1),this.currentLocation=this.getCurrentLocation(-1)}emitCurrentTagToken(){let t=this.currentToken;this.prepareToken(t),t.tagID=B(t.tagName),t.type===f.START_TAG?(this.lastStartTagName=t.tagName,this.handler.onStartTag(t)):(t.attrs.length>0&&this._err(d.endTagWithAttributes),t.selfClosing&&this._err(d.endTagWithTrailingSolidus),this.handler.onEndTag(t)),this.preprocessor.dropParsedChunk()}emitCurrentComment(t){this.prepareToken(t),this.handler.onComment(t),this.preprocessor.dropParsedChunk()}emitCurrentDoctype(t){this.prepareToken(t),this.handler.onDoctype(t),this.preprocessor.dropParsedChunk()}_emitCurrentCharacterToken(t){if(this.currentCharacterToken){switch(t&&this.currentCharacterToken.location&&(this.currentCharacterToken.location.endLine=t.startLine,this.currentCharacterToken.location.endCol=t.startCol,this.currentCharacterToken.location.endOffset=t.startOffset),this.currentCharacterToken.type){case f.CHARACTER:{this.handler.onCharacter(this.currentCharacterToken);break}case f.NULL_CHARACTER:{this.handler.onNullCharacter(this.currentCharacterToken);break}case f.WHITESPACE_CHARACTER:{this.handler.onWhitespaceCharacter(this.currentCharacterToken);break}}this.currentCharacterToken=null}}_emitEOFToken(){let t=this.getCurrentLocation(0);t&&(t.endLine=t.startLine,t.endCol=t.startCol,t.endOffset=t.startOffset),this._emitCurrentCharacterToken(t),this.handler.onEof({type:f.EOF,location:t}),this.active=!1}_appendCharToCurrentCharacterToken(t,a){if(this.currentCharacterToken)if(this.currentCharacterToken.type===t){this.currentCharacterToken.chars+=a;return}else this.currentLocation=this.getCurrentLocation(0),this._emitCurrentCharacterToken(this.currentLocation),this.preprocessor.dropParsedChunk();this._createCharacterToken(t,a)}_emitCodePoint(t){let a=Be(t)?f.WHITESPACE_CHARACTER:t===s.NULL?f.NULL_CHARACTER:f.CHARACTER;this._appendCharToCurrentCharacterToken(a,String.fromCodePoint(t))}_emitChars(t){this._appendCharToCurrentCharacterToken(f.CHARACTER,t)}_startCharacterReference(){this.returnState=this.state,this.state=i.CHARACTER_REFERENCE,this.entityStartPos=this.preprocessor.pos,this.entityDecoder.startEntity(this._isCharacterReferenceInAttribute()?D.Attribute:D.Legacy)}_isCharacterReferenceInAttribute(){return this.returnState===i.ATTRIBUTE_VALUE_DOUBLE_QUOTED||this.returnState===i.ATTRIBUTE_VALUE_SINGLE_QUOTED||this.returnState===i.ATTRIBUTE_VALUE_UNQUOTED}_flushCodePointConsumedAsCharacterReference(t){this._isCharacterReferenceInAttribute()?this.currentAttr.value+=String.fromCodePoint(t):this._emitCodePoint(t)}_callState(t){switch(this.state){case i.DATA:{this._stateData(t);break}case i.RCDATA:{this._stateRcdata(t);break}case i.RAWTEXT:{this._stateRawtext(t);break}case i.SCRIPT_DATA:{this._stateScriptData(t);break}case i.PLAINTEXT:{this._statePlaintext(t);break}case i.TAG_OPEN:{this._stateTagOpen(t);break}case i.END_TAG_OPEN:{this._stateEndTagOpen(t);break}case i.TAG_NAME:{this._stateTagName(t);break}case i.RCDATA_LESS_THAN_SIGN:{this._stateRcdataLessThanSign(t);break}case i.RCDATA_END_TAG_OPEN:{this._stateRcdataEndTagOpen(t);break}case i.RCDATA_END_TAG_NAME:{this._stateRcdataEndTagName(t);break}case i.RAWTEXT_LESS_THAN_SIGN:{this._stateRawtextLessThanSign(t);break}case i.RAWTEXT_END_TAG_OPEN:{this._stateRawtextEndTagOpen(t);break}case i.RAWTEXT_END_TAG_NAME:{this._stateRawtextEndTagName(t);break}case i.SCRIPT_DATA_LESS_THAN_SIGN:{this._stateScriptDataLessThanSign(t);break}case i.SCRIPT_DATA_END_TAG_OPEN:{this._stateScriptDataEndTagOpen(t);break}case i.SCRIPT_DATA_END_TAG_NAME:{this._stateScriptDataEndTagName(t);break}case i.SCRIPT_DATA_ESCAPE_START:{this._stateScriptDataEscapeStart(t);break}case i.SCRIPT_DATA_ESCAPE_START_DASH:{this._stateScriptDataEscapeStartDash(t);break}case i.SCRIPT_DATA_ESCAPED:{this._stateScriptDataEscaped(t);break}case i.SCRIPT_DATA_ESCAPED_DASH:{this._stateScriptDataEscapedDash(t);break}case i.SCRIPT_DATA_ESCAPED_DASH_DASH:{this._stateScriptDataEscapedDashDash(t);break}case i.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN:{this._stateScriptDataEscapedLessThanSign(t);break}case i.SCRIPT_DATA_ESCAPED_END_TAG_OPEN:{this._stateScriptDataEscapedEndTagOpen(t);break}case i.SCRIPT_DATA_ESCAPED_END_TAG_NAME:{this._stateScriptDataEscapedEndTagName(t);break}case i.SCRIPT_DATA_DOUBLE_ESCAPE_START:{this._stateScriptDataDoubleEscapeStart(t);break}case i.SCRIPT_DATA_DOUBLE_ESCAPED:{this._stateScriptDataDoubleEscaped(t);break}case i.SCRIPT_DATA_DOUBLE_ESCAPED_DASH:{this._stateScriptDataDoubleEscapedDash(t);break}case i.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH:{this._stateScriptDataDoubleEscapedDashDash(t);break}case i.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN:{this._stateScriptDataDoubleEscapedLessThanSign(t);break}case i.SCRIPT_DATA_DOUBLE_ESCAPE_END:{this._stateScriptDataDoubleEscapeEnd(t);break}case i.BEFORE_ATTRIBUTE_NAME:{this._stateBeforeAttributeName(t);break}case i.ATTRIBUTE_NAME:{this._stateAttributeName(t);break}case i.AFTER_ATTRIBUTE_NAME:{this._stateAfterAttributeName(t);break}case i.BEFORE_ATTRIBUTE_VALUE:{this._stateBeforeAttributeValue(t);break}case i.ATTRIBUTE_VALUE_DOUBLE_QUOTED:{this._stateAttributeValueDoubleQuoted(t);break}case i.ATTRIBUTE_VALUE_SINGLE_QUOTED:{this._stateAttributeValueSingleQuoted(t);break}case i.ATTRIBUTE_VALUE_UNQUOTED:{this._stateAttributeValueUnquoted(t);break}case i.AFTER_ATTRIBUTE_VALUE_QUOTED:{this._stateAfterAttributeValueQuoted(t);break}case i.SELF_CLOSING_START_TAG:{this._stateSelfClosingStartTag(t);break}case i.BOGUS_COMMENT:{this._stateBogusComment(t);break}case i.MARKUP_DECLARATION_OPEN:{this._stateMarkupDeclarationOpen(t);break}case i.COMMENT_START:{this._stateCommentStart(t);break}case i.COMMENT_START_DASH:{this._stateCommentStartDash(t);break}case i.COMMENT:{this._stateComment(t);break}case i.COMMENT_LESS_THAN_SIGN:{this._stateCommentLessThanSign(t);break}case i.COMMENT_LESS_THAN_SIGN_BANG:{this._stateCommentLessThanSignBang(t);break}case i.COMMENT_LESS_THAN_SIGN_BANG_DASH:{this._stateCommentLessThanSignBangDash(t);break}case i.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH:{this._stateCommentLessThanSignBangDashDash(t);break}case i.COMMENT_END_DASH:{this._stateCommentEndDash(t);break}case i.COMMENT_END:{this._stateCommentEnd(t);break}case i.COMMENT_END_BANG:{this._stateCommentEndBang(t);break}case i.DOCTYPE:{this._stateDoctype(t);break}case i.BEFORE_DOCTYPE_NAME:{this._stateBeforeDoctypeName(t);break}case i.DOCTYPE_NAME:{this._stateDoctypeName(t);break}case i.AFTER_DOCTYPE_NAME:{this._stateAfterDoctypeName(t);break}case i.AFTER_DOCTYPE_PUBLIC_KEYWORD:{this._stateAfterDoctypePublicKeyword(t);break}case i.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER:{this._stateBeforeDoctypePublicIdentifier(t);break}case i.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED:{this._stateDoctypePublicIdentifierDoubleQuoted(t);break}case i.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED:{this._stateDoctypePublicIdentifierSingleQuoted(t);break}case i.AFTER_DOCTYPE_PUBLIC_IDENTIFIER:{this._stateAfterDoctypePublicIdentifier(t);break}case i.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS:{this._stateBetweenDoctypePublicAndSystemIdentifiers(t);break}case i.AFTER_DOCTYPE_SYSTEM_KEYWORD:{this._stateAfterDoctypeSystemKeyword(t);break}case i.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER:{this._stateBeforeDoctypeSystemIdentifier(t);break}case i.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED:{this._stateDoctypeSystemIdentifierDoubleQuoted(t);break}case i.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED:{this._stateDoctypeSystemIdentifierSingleQuoted(t);break}case i.AFTER_DOCTYPE_SYSTEM_IDENTIFIER:{this._stateAfterDoctypeSystemIdentifier(t);break}case i.BOGUS_DOCTYPE:{this._stateBogusDoctype(t);break}case i.CDATA_SECTION:{this._stateCdataSection(t);break}case i.CDATA_SECTION_BRACKET:{this._stateCdataSectionBracket(t);break}case i.CDATA_SECTION_END:{this._stateCdataSectionEnd(t);break}case i.CHARACTER_REFERENCE:{this._stateCharacterReference();break}case i.AMBIGUOUS_AMPERSAND:{this._stateAmbiguousAmpersand(t);break}default:throw new Error("Unknown state")}}_stateData(t){switch(t){case s.LESS_THAN_SIGN:{this.state=i.TAG_OPEN;break}case s.AMPERSAND:{this._startCharacterReference();break}case s.NULL:{this._err(d.unexpectedNullCharacter),this._emitCodePoint(t);break}case s.EOF:{this._emitEOFToken();break}default:this._emitCodePoint(t)}}_stateRcdata(t){switch(t){case s.AMPERSAND:{this._startCharacterReference();break}case s.LESS_THAN_SIGN:{this.state=i.RCDATA_LESS_THAN_SIGN;break}case s.NULL:{this._err(d.unexpectedNullCharacter),this._emitChars(m);break}case s.EOF:{this._emitEOFToken();break}default:this._emitCodePoint(t)}}_stateRawtext(t){switch(t){case s.LESS_THAN_SIGN:{this.state=i.RAWTEXT_LESS_THAN_SIGN;break}case s.NULL:{this._err(d.unexpectedNullCharacter),this._emitChars(m);break}case s.EOF:{this._emitEOFToken();break}default:this._emitCodePoint(t)}}_stateScriptData(t){switch(t){case s.LESS_THAN_SIGN:{this.state=i.SCRIPT_DATA_LESS_THAN_SIGN;break}case s.NULL:{this._err(d.unexpectedNullCharacter),this._emitChars(m);break}case s.EOF:{this._emitEOFToken();break}default:this._emitCodePoint(t)}}_statePlaintext(t){switch(t){case s.NULL:{this._err(d.unexpectedNullCharacter),this._emitChars(m);break}case s.EOF:{this._emitEOFToken();break}default:this._emitCodePoint(t)}}_stateTagOpen(t){if(x(t))this._createStartTagToken(),this.state=i.TAG_NAME,this._stateTagName(t);else switch(t){case s.EXCLAMATION_MARK:{this.state=i.MARKUP_DECLARATION_OPEN;break}case s.SOLIDUS:{this.state=i.END_TAG_OPEN;break}case s.QUESTION_MARK:{this._err(d.unexpectedQuestionMarkInsteadOfTagName),this._createCommentToken(1),this.state=i.BOGUS_COMMENT,this._stateBogusComment(t);break}case s.EOF:{this._err(d.eofBeforeTagName),this._emitChars("<"),this._emitEOFToken();break}default:this._err(d.invalidFirstCharacterOfTagName),this._emitChars("<"),this.state=i.DATA,this._stateData(t)}}_stateEndTagOpen(t){if(x(t))this._createEndTagToken(),this.state=i.TAG_NAME,this._stateTagName(t);else switch(t){case s.GREATER_THAN_SIGN:{this._err(d.missingEndTagName),this.state=i.DATA;break}case s.EOF:{this._err(d.eofBeforeTagName),this._emitChars("</"),this._emitEOFToken();break}default:this._err(d.invalidFirstCharacterOfTagName),this._createCommentToken(2),this.state=i.BOGUS_COMMENT,this._stateBogusComment(t)}}_stateTagName(t){let a=this.currentToken;switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:{this.state=i.BEFORE_ATTRIBUTE_NAME;break}case s.SOLIDUS:{this.state=i.SELF_CLOSING_START_TAG;break}case s.GREATER_THAN_SIGN:{this.state=i.DATA,this.emitCurrentTagToken();break}case s.NULL:{this._err(d.unexpectedNullCharacter),a.tagName+=m;break}case s.EOF:{this._err(d.eofInTag),this._emitEOFToken();break}default:a.tagName+=String.fromCodePoint(F(t)?ae(t):t)}}_stateRcdataLessThanSign(t){t===s.SOLIDUS?this.state=i.RCDATA_END_TAG_OPEN:(this._emitChars("<"),this.state=i.RCDATA,this._stateRcdata(t))}_stateRcdataEndTagOpen(t){x(t)?(this.state=i.RCDATA_END_TAG_NAME,this._stateRcdataEndTagName(t)):(this._emitChars("</"),this.state=i.RCDATA,this._stateRcdata(t))}handleSpecialEndTag(t){if(!this.preprocessor.startsWith(this.lastStartTagName,!1))return!this._ensureHibernation();this._createEndTagToken();let a=this.currentToken;switch(a.tagName=this.lastStartTagName,this.preprocessor.peek(this.lastStartTagName.length)){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:return this._advanceBy(this.lastStartTagName.length),this.state=i.BEFORE_ATTRIBUTE_NAME,!1;case s.SOLIDUS:return this._advanceBy(this.lastStartTagName.length),this.state=i.SELF_CLOSING_START_TAG,!1;case s.GREATER_THAN_SIGN:return this._advanceBy(this.lastStartTagName.length),this.emitCurrentTagToken(),this.state=i.DATA,!1;default:return!this._ensureHibernation()}}_stateRcdataEndTagName(t){this.handleSpecialEndTag(t)&&(this._emitChars("</"),this.state=i.RCDATA,this._stateRcdata(t))}_stateRawtextLessThanSign(t){t===s.SOLIDUS?this.state=i.RAWTEXT_END_TAG_OPEN:(this._emitChars("<"),this.state=i.RAWTEXT,this._stateRawtext(t))}_stateRawtextEndTagOpen(t){x(t)?(this.state=i.RAWTEXT_END_TAG_NAME,this._stateRawtextEndTagName(t)):(this._emitChars("</"),this.state=i.RAWTEXT,this._stateRawtext(t))}_stateRawtextEndTagName(t){this.handleSpecialEndTag(t)&&(this._emitChars("</"),this.state=i.RAWTEXT,this._stateRawtext(t))}_stateScriptDataLessThanSign(t){switch(t){case s.SOLIDUS:{this.state=i.SCRIPT_DATA_END_TAG_OPEN;break}case s.EXCLAMATION_MARK:{this.state=i.SCRIPT_DATA_ESCAPE_START,this._emitChars("<!");break}default:this._emitChars("<"),this.state=i.SCRIPT_DATA,this._stateScriptData(t)}}_stateScriptDataEndTagOpen(t){x(t)?(this.state=i.SCRIPT_DATA_END_TAG_NAME,this._stateScriptDataEndTagName(t)):(this._emitChars("</"),this.state=i.SCRIPT_DATA,this._stateScriptData(t))}_stateScriptDataEndTagName(t){this.handleSpecialEndTag(t)&&(this._emitChars("</"),this.state=i.SCRIPT_DATA,this._stateScriptData(t))}_stateScriptDataEscapeStart(t){t===s.HYPHEN_MINUS?(this.state=i.SCRIPT_DATA_ESCAPE_START_DASH,this._emitChars("-")):(this.state=i.SCRIPT_DATA,this._stateScriptData(t))}_stateScriptDataEscapeStartDash(t){t===s.HYPHEN_MINUS?(this.state=i.SCRIPT_DATA_ESCAPED_DASH_DASH,this._emitChars("-")):(this.state=i.SCRIPT_DATA,this._stateScriptData(t))}_stateScriptDataEscaped(t){switch(t){case s.HYPHEN_MINUS:{this.state=i.SCRIPT_DATA_ESCAPED_DASH,this._emitChars("-");break}case s.LESS_THAN_SIGN:{this.state=i.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;break}case s.NULL:{this._err(d.unexpectedNullCharacter),this._emitChars(m);break}case s.EOF:{this._err(d.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break}default:this._emitCodePoint(t)}}_stateScriptDataEscapedDash(t){switch(t){case s.HYPHEN_MINUS:{this.state=i.SCRIPT_DATA_ESCAPED_DASH_DASH,this._emitChars("-");break}case s.LESS_THAN_SIGN:{this.state=i.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;break}case s.NULL:{this._err(d.unexpectedNullCharacter),this.state=i.SCRIPT_DATA_ESCAPED,this._emitChars(m);break}case s.EOF:{this._err(d.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break}default:this.state=i.SCRIPT_DATA_ESCAPED,this._emitCodePoint(t)}}_stateScriptDataEscapedDashDash(t){switch(t){case s.HYPHEN_MINUS:{this._emitChars("-");break}case s.LESS_THAN_SIGN:{this.state=i.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;break}case s.GREATER_THAN_SIGN:{this.state=i.SCRIPT_DATA,this._emitChars(">");break}case s.NULL:{this._err(d.unexpectedNullCharacter),this.state=i.SCRIPT_DATA_ESCAPED,this._emitChars(m);break}case s.EOF:{this._err(d.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break}default:this.state=i.SCRIPT_DATA_ESCAPED,this._emitCodePoint(t)}}_stateScriptDataEscapedLessThanSign(t){t===s.SOLIDUS?this.state=i.SCRIPT_DATA_ESCAPED_END_TAG_OPEN:x(t)?(this._emitChars("<"),this.state=i.SCRIPT_DATA_DOUBLE_ESCAPE_START,this._stateScriptDataDoubleEscapeStart(t)):(this._emitChars("<"),this.state=i.SCRIPT_DATA_ESCAPED,this._stateScriptDataEscaped(t))}_stateScriptDataEscapedEndTagOpen(t){x(t)?(this.state=i.SCRIPT_DATA_ESCAPED_END_TAG_NAME,this._stateScriptDataEscapedEndTagName(t)):(this._emitChars("</"),this.state=i.SCRIPT_DATA_ESCAPED,this._stateScriptDataEscaped(t))}_stateScriptDataEscapedEndTagName(t){this.handleSpecialEndTag(t)&&(this._emitChars("</"),this.state=i.SCRIPT_DATA_ESCAPED,this._stateScriptDataEscaped(t))}_stateScriptDataDoubleEscapeStart(t){if(this.preprocessor.startsWith(O.SCRIPT,!1)&&xe(this.preprocessor.peek(O.SCRIPT.length))){this._emitCodePoint(t);for(let a=0;a<O.SCRIPT.length;a++)this._emitCodePoint(this._consume());this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED}else this._ensureHibernation()||(this.state=i.SCRIPT_DATA_ESCAPED,this._stateScriptDataEscaped(t))}_stateScriptDataDoubleEscaped(t){switch(t){case s.HYPHEN_MINUS:{this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED_DASH,this._emitChars("-");break}case s.LESS_THAN_SIGN:{this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN,this._emitChars("<");break}case s.NULL:{this._err(d.unexpectedNullCharacter),this._emitChars(m);break}case s.EOF:{this._err(d.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break}default:this._emitCodePoint(t)}}_stateScriptDataDoubleEscapedDash(t){switch(t){case s.HYPHEN_MINUS:{this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH,this._emitChars("-");break}case s.LESS_THAN_SIGN:{this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN,this._emitChars("<");break}case s.NULL:{this._err(d.unexpectedNullCharacter),this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED,this._emitChars(m);break}case s.EOF:{this._err(d.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break}default:this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED,this._emitCodePoint(t)}}_stateScriptDataDoubleEscapedDashDash(t){switch(t){case s.HYPHEN_MINUS:{this._emitChars("-");break}case s.LESS_THAN_SIGN:{this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN,this._emitChars("<");break}case s.GREATER_THAN_SIGN:{this.state=i.SCRIPT_DATA,this._emitChars(">");break}case s.NULL:{this._err(d.unexpectedNullCharacter),this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED,this._emitChars(m);break}case s.EOF:{this._err(d.eofInScriptHtmlCommentLikeText),this._emitEOFToken();break}default:this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED,this._emitCodePoint(t)}}_stateScriptDataDoubleEscapedLessThanSign(t){t===s.SOLIDUS?(this.state=i.SCRIPT_DATA_DOUBLE_ESCAPE_END,this._emitChars("/")):(this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED,this._stateScriptDataDoubleEscaped(t))}_stateScriptDataDoubleEscapeEnd(t){if(this.preprocessor.startsWith(O.SCRIPT,!1)&&xe(this.preprocessor.peek(O.SCRIPT.length))){this._emitCodePoint(t);for(let a=0;a<O.SCRIPT.length;a++)this._emitCodePoint(this._consume());this.state=i.SCRIPT_DATA_ESCAPED}else this._ensureHibernation()||(this.state=i.SCRIPT_DATA_DOUBLE_ESCAPED,this._stateScriptDataDoubleEscaped(t))}_stateBeforeAttributeName(t){switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:break;case s.SOLIDUS:case s.GREATER_THAN_SIGN:case s.EOF:{this.state=i.AFTER_ATTRIBUTE_NAME,this._stateAfterAttributeName(t);break}case s.EQUALS_SIGN:{this._err(d.unexpectedEqualsSignBeforeAttributeName),this._createAttr("="),this.state=i.ATTRIBUTE_NAME;break}default:this._createAttr(""),this.state=i.ATTRIBUTE_NAME,this._stateAttributeName(t)}}_stateAttributeName(t){switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:case s.SOLIDUS:case s.GREATER_THAN_SIGN:case s.EOF:{this._leaveAttrName(),this.state=i.AFTER_ATTRIBUTE_NAME,this._stateAfterAttributeName(t);break}case s.EQUALS_SIGN:{this._leaveAttrName(),this.state=i.BEFORE_ATTRIBUTE_VALUE;break}case s.QUOTATION_MARK:case s.APOSTROPHE:case s.LESS_THAN_SIGN:{this._err(d.unexpectedCharacterInAttributeName),this.currentAttr.name+=String.fromCodePoint(t);break}case s.NULL:{this._err(d.unexpectedNullCharacter),this.currentAttr.name+=m;break}default:this.currentAttr.name+=String.fromCodePoint(F(t)?ae(t):t)}}_stateAfterAttributeName(t){switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:break;case s.SOLIDUS:{this.state=i.SELF_CLOSING_START_TAG;break}case s.EQUALS_SIGN:{this.state=i.BEFORE_ATTRIBUTE_VALUE;break}case s.GREATER_THAN_SIGN:{this.state=i.DATA,this.emitCurrentTagToken();break}case s.EOF:{this._err(d.eofInTag),this._emitEOFToken();break}default:this._createAttr(""),this.state=i.ATTRIBUTE_NAME,this._stateAttributeName(t)}}_stateBeforeAttributeValue(t){switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:break;case s.QUOTATION_MARK:{this.state=i.ATTRIBUTE_VALUE_DOUBLE_QUOTED;break}case s.APOSTROPHE:{this.state=i.ATTRIBUTE_VALUE_SINGLE_QUOTED;break}case s.GREATER_THAN_SIGN:{this._err(d.missingAttributeValue),this.state=i.DATA,this.emitCurrentTagToken();break}default:this.state=i.ATTRIBUTE_VALUE_UNQUOTED,this._stateAttributeValueUnquoted(t)}}_stateAttributeValueDoubleQuoted(t){switch(t){case s.QUOTATION_MARK:{this.state=i.AFTER_ATTRIBUTE_VALUE_QUOTED;break}case s.AMPERSAND:{this._startCharacterReference();break}case s.NULL:{this._err(d.unexpectedNullCharacter),this.currentAttr.value+=m;break}case s.EOF:{this._err(d.eofInTag),this._emitEOFToken();break}default:this.currentAttr.value+=String.fromCodePoint(t)}}_stateAttributeValueSingleQuoted(t){switch(t){case s.APOSTROPHE:{this.state=i.AFTER_ATTRIBUTE_VALUE_QUOTED;break}case s.AMPERSAND:{this._startCharacterReference();break}case s.NULL:{this._err(d.unexpectedNullCharacter),this.currentAttr.value+=m;break}case s.EOF:{this._err(d.eofInTag),this._emitEOFToken();break}default:this.currentAttr.value+=String.fromCodePoint(t)}}_stateAttributeValueUnquoted(t){switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:{this._leaveAttrValue(),this.state=i.BEFORE_ATTRIBUTE_NAME;break}case s.AMPERSAND:{this._startCharacterReference();break}case s.GREATER_THAN_SIGN:{this._leaveAttrValue(),this.state=i.DATA,this.emitCurrentTagToken();break}case s.NULL:{this._err(d.unexpectedNullCharacter),this.currentAttr.value+=m;break}case s.QUOTATION_MARK:case s.APOSTROPHE:case s.LESS_THAN_SIGN:case s.EQUALS_SIGN:case s.GRAVE_ACCENT:{this._err(d.unexpectedCharacterInUnquotedAttributeValue),this.currentAttr.value+=String.fromCodePoint(t);break}case s.EOF:{this._err(d.eofInTag),this._emitEOFToken();break}default:this.currentAttr.value+=String.fromCodePoint(t)}}_stateAfterAttributeValueQuoted(t){switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:{this._leaveAttrValue(),this.state=i.BEFORE_ATTRIBUTE_NAME;break}case s.SOLIDUS:{this._leaveAttrValue(),this.state=i.SELF_CLOSING_START_TAG;break}case s.GREATER_THAN_SIGN:{this._leaveAttrValue(),this.state=i.DATA,this.emitCurrentTagToken();break}case s.EOF:{this._err(d.eofInTag),this._emitEOFToken();break}default:this._err(d.missingWhitespaceBetweenAttributes),this.state=i.BEFORE_ATTRIBUTE_NAME,this._stateBeforeAttributeName(t)}}_stateSelfClosingStartTag(t){switch(t){case s.GREATER_THAN_SIGN:{let a=this.currentToken;a.selfClosing=!0,this.state=i.DATA,this.emitCurrentTagToken();break}case s.EOF:{this._err(d.eofInTag),this._emitEOFToken();break}default:this._err(d.unexpectedSolidusInTag),this.state=i.BEFORE_ATTRIBUTE_NAME,this._stateBeforeAttributeName(t)}}_stateBogusComment(t){let a=this.currentToken;switch(t){case s.GREATER_THAN_SIGN:{this.state=i.DATA,this.emitCurrentComment(a);break}case s.EOF:{this.emitCurrentComment(a),this._emitEOFToken();break}case s.NULL:{this._err(d.unexpectedNullCharacter),a.data+=m;break}default:a.data+=String.fromCodePoint(t)}}_stateMarkupDeclarationOpen(t){this._consumeSequenceIfMatch(O.DASH_DASH,!0)?(this._createCommentToken(O.DASH_DASH.length+1),this.state=i.COMMENT_START):this._consumeSequenceIfMatch(O.DOCTYPE,!1)?(this.currentLocation=this.getCurrentLocation(O.DOCTYPE.length+1),this.state=i.DOCTYPE):this._consumeSequenceIfMatch(O.CDATA_START,!0)?this.inForeignNode?this.state=i.CDATA_SECTION:(this._err(d.cdataInHtmlContent),this._createCommentToken(O.CDATA_START.length+1),this.currentToken.data="[CDATA[",this.state=i.BOGUS_COMMENT):this._ensureHibernation()||(this._err(d.incorrectlyOpenedComment),this._createCommentToken(2),this.state=i.BOGUS_COMMENT,this._stateBogusComment(t))}_stateCommentStart(t){switch(t){case s.HYPHEN_MINUS:{this.state=i.COMMENT_START_DASH;break}case s.GREATER_THAN_SIGN:{this._err(d.abruptClosingOfEmptyComment),this.state=i.DATA;let a=this.currentToken;this.emitCurrentComment(a);break}default:this.state=i.COMMENT,this._stateComment(t)}}_stateCommentStartDash(t){let a=this.currentToken;switch(t){case s.HYPHEN_MINUS:{this.state=i.COMMENT_END;break}case s.GREATER_THAN_SIGN:{this._err(d.abruptClosingOfEmptyComment),this.state=i.DATA,this.emitCurrentComment(a);break}case s.EOF:{this._err(d.eofInComment),this.emitCurrentComment(a),this._emitEOFToken();break}default:a.data+="-",this.state=i.COMMENT,this._stateComment(t)}}_stateComment(t){let a=this.currentToken;switch(t){case s.HYPHEN_MINUS:{this.state=i.COMMENT_END_DASH;break}case s.LESS_THAN_SIGN:{a.data+="<",this.state=i.COMMENT_LESS_THAN_SIGN;break}case s.NULL:{this._err(d.unexpectedNullCharacter),a.data+=m;break}case s.EOF:{this._err(d.eofInComment),this.emitCurrentComment(a),this._emitEOFToken();break}default:a.data+=String.fromCodePoint(t)}}_stateCommentLessThanSign(t){let a=this.currentToken;switch(t){case s.EXCLAMATION_MARK:{a.data+="!",this.state=i.COMMENT_LESS_THAN_SIGN_BANG;break}case s.LESS_THAN_SIGN:{a.data+="<";break}default:this.state=i.COMMENT,this._stateComment(t)}}_stateCommentLessThanSignBang(t){t===s.HYPHEN_MINUS?this.state=i.COMMENT_LESS_THAN_SIGN_BANG_DASH:(this.state=i.COMMENT,this._stateComment(t))}_stateCommentLessThanSignBangDash(t){t===s.HYPHEN_MINUS?this.state=i.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH:(this.state=i.COMMENT_END_DASH,this._stateCommentEndDash(t))}_stateCommentLessThanSignBangDashDash(t){t!==s.GREATER_THAN_SIGN&&t!==s.EOF&&this._err(d.nestedComment),this.state=i.COMMENT_END,this._stateCommentEnd(t)}_stateCommentEndDash(t){let a=this.currentToken;switch(t){case s.HYPHEN_MINUS:{this.state=i.COMMENT_END;break}case s.EOF:{this._err(d.eofInComment),this.emitCurrentComment(a),this._emitEOFToken();break}default:a.data+="-",this.state=i.COMMENT,this._stateComment(t)}}_stateCommentEnd(t){let a=this.currentToken;switch(t){case s.GREATER_THAN_SIGN:{this.state=i.DATA,this.emitCurrentComment(a);break}case s.EXCLAMATION_MARK:{this.state=i.COMMENT_END_BANG;break}case s.HYPHEN_MINUS:{a.data+="-";break}case s.EOF:{this._err(d.eofInComment),this.emitCurrentComment(a),this._emitEOFToken();break}default:a.data+="--",this.state=i.COMMENT,this._stateComment(t)}}_stateCommentEndBang(t){let a=this.currentToken;switch(t){case s.HYPHEN_MINUS:{a.data+="--!",this.state=i.COMMENT_END_DASH;break}case s.GREATER_THAN_SIGN:{this._err(d.incorrectlyClosedComment),this.state=i.DATA,this.emitCurrentComment(a);break}case s.EOF:{this._err(d.eofInComment),this.emitCurrentComment(a),this._emitEOFToken();break}default:a.data+="--!",this.state=i.COMMENT,this._stateComment(t)}}_stateDoctype(t){switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:{this.state=i.BEFORE_DOCTYPE_NAME;break}case s.GREATER_THAN_SIGN:{this.state=i.BEFORE_DOCTYPE_NAME,this._stateBeforeDoctypeName(t);break}case s.EOF:{this._err(d.eofInDoctype),this._createDoctypeToken(null);let a=this.currentToken;a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:this._err(d.missingWhitespaceBeforeDoctypeName),this.state=i.BEFORE_DOCTYPE_NAME,this._stateBeforeDoctypeName(t)}}_stateBeforeDoctypeName(t){if(F(t))this._createDoctypeToken(String.fromCharCode(ae(t))),this.state=i.DOCTYPE_NAME;else switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:break;case s.NULL:{this._err(d.unexpectedNullCharacter),this._createDoctypeToken(m),this.state=i.DOCTYPE_NAME;break}case s.GREATER_THAN_SIGN:{this._err(d.missingDoctypeName),this._createDoctypeToken(null);let a=this.currentToken;a.forceQuirks=!0,this.emitCurrentDoctype(a),this.state=i.DATA;break}case s.EOF:{this._err(d.eofInDoctype),this._createDoctypeToken(null);let a=this.currentToken;a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:this._createDoctypeToken(String.fromCodePoint(t)),this.state=i.DOCTYPE_NAME}}_stateDoctypeName(t){let a=this.currentToken;switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:{this.state=i.AFTER_DOCTYPE_NAME;break}case s.GREATER_THAN_SIGN:{this.state=i.DATA,this.emitCurrentDoctype(a);break}case s.NULL:{this._err(d.unexpectedNullCharacter),a.name+=m;break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:a.name+=String.fromCodePoint(F(t)?ae(t):t)}}_stateAfterDoctypeName(t){let a=this.currentToken;switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:break;case s.GREATER_THAN_SIGN:{this.state=i.DATA,this.emitCurrentDoctype(a);break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:this._consumeSequenceIfMatch(O.PUBLIC,!1)?this.state=i.AFTER_DOCTYPE_PUBLIC_KEYWORD:this._consumeSequenceIfMatch(O.SYSTEM,!1)?this.state=i.AFTER_DOCTYPE_SYSTEM_KEYWORD:this._ensureHibernation()||(this._err(d.invalidCharacterSequenceAfterDoctypeName),a.forceQuirks=!0,this.state=i.BOGUS_DOCTYPE,this._stateBogusDoctype(t))}}_stateAfterDoctypePublicKeyword(t){let a=this.currentToken;switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:{this.state=i.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER;break}case s.QUOTATION_MARK:{this._err(d.missingWhitespaceAfterDoctypePublicKeyword),a.publicId="",this.state=i.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;break}case s.APOSTROPHE:{this._err(d.missingWhitespaceAfterDoctypePublicKeyword),a.publicId="",this.state=i.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;break}case s.GREATER_THAN_SIGN:{this._err(d.missingDoctypePublicIdentifier),a.forceQuirks=!0,this.state=i.DATA,this.emitCurrentDoctype(a);break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:this._err(d.missingQuoteBeforeDoctypePublicIdentifier),a.forceQuirks=!0,this.state=i.BOGUS_DOCTYPE,this._stateBogusDoctype(t)}}_stateBeforeDoctypePublicIdentifier(t){let a=this.currentToken;switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:break;case s.QUOTATION_MARK:{a.publicId="",this.state=i.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;break}case s.APOSTROPHE:{a.publicId="",this.state=i.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;break}case s.GREATER_THAN_SIGN:{this._err(d.missingDoctypePublicIdentifier),a.forceQuirks=!0,this.state=i.DATA,this.emitCurrentDoctype(a);break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:this._err(d.missingQuoteBeforeDoctypePublicIdentifier),a.forceQuirks=!0,this.state=i.BOGUS_DOCTYPE,this._stateBogusDoctype(t)}}_stateDoctypePublicIdentifierDoubleQuoted(t){let a=this.currentToken;switch(t){case s.QUOTATION_MARK:{this.state=i.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;break}case s.NULL:{this._err(d.unexpectedNullCharacter),a.publicId+=m;break}case s.GREATER_THAN_SIGN:{this._err(d.abruptDoctypePublicIdentifier),a.forceQuirks=!0,this.emitCurrentDoctype(a),this.state=i.DATA;break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:a.publicId+=String.fromCodePoint(t)}}_stateDoctypePublicIdentifierSingleQuoted(t){let a=this.currentToken;switch(t){case s.APOSTROPHE:{this.state=i.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;break}case s.NULL:{this._err(d.unexpectedNullCharacter),a.publicId+=m;break}case s.GREATER_THAN_SIGN:{this._err(d.abruptDoctypePublicIdentifier),a.forceQuirks=!0,this.emitCurrentDoctype(a),this.state=i.DATA;break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:a.publicId+=String.fromCodePoint(t)}}_stateAfterDoctypePublicIdentifier(t){let a=this.currentToken;switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:{this.state=i.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS;break}case s.GREATER_THAN_SIGN:{this.state=i.DATA,this.emitCurrentDoctype(a);break}case s.QUOTATION_MARK:{this._err(d.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers),a.systemId="",this.state=i.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;break}case s.APOSTROPHE:{this._err(d.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers),a.systemId="",this.state=i.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:this._err(d.missingQuoteBeforeDoctypeSystemIdentifier),a.forceQuirks=!0,this.state=i.BOGUS_DOCTYPE,this._stateBogusDoctype(t)}}_stateBetweenDoctypePublicAndSystemIdentifiers(t){let a=this.currentToken;switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:break;case s.GREATER_THAN_SIGN:{this.emitCurrentDoctype(a),this.state=i.DATA;break}case s.QUOTATION_MARK:{a.systemId="",this.state=i.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;break}case s.APOSTROPHE:{a.systemId="",this.state=i.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:this._err(d.missingQuoteBeforeDoctypeSystemIdentifier),a.forceQuirks=!0,this.state=i.BOGUS_DOCTYPE,this._stateBogusDoctype(t)}}_stateAfterDoctypeSystemKeyword(t){let a=this.currentToken;switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:{this.state=i.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER;break}case s.QUOTATION_MARK:{this._err(d.missingWhitespaceAfterDoctypeSystemKeyword),a.systemId="",this.state=i.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;break}case s.APOSTROPHE:{this._err(d.missingWhitespaceAfterDoctypeSystemKeyword),a.systemId="",this.state=i.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;break}case s.GREATER_THAN_SIGN:{this._err(d.missingDoctypeSystemIdentifier),a.forceQuirks=!0,this.state=i.DATA,this.emitCurrentDoctype(a);break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:this._err(d.missingQuoteBeforeDoctypeSystemIdentifier),a.forceQuirks=!0,this.state=i.BOGUS_DOCTYPE,this._stateBogusDoctype(t)}}_stateBeforeDoctypeSystemIdentifier(t){let a=this.currentToken;switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:break;case s.QUOTATION_MARK:{a.systemId="",this.state=i.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;break}case s.APOSTROPHE:{a.systemId="",this.state=i.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;break}case s.GREATER_THAN_SIGN:{this._err(d.missingDoctypeSystemIdentifier),a.forceQuirks=!0,this.state=i.DATA,this.emitCurrentDoctype(a);break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:this._err(d.missingQuoteBeforeDoctypeSystemIdentifier),a.forceQuirks=!0,this.state=i.BOGUS_DOCTYPE,this._stateBogusDoctype(t)}}_stateDoctypeSystemIdentifierDoubleQuoted(t){let a=this.currentToken;switch(t){case s.QUOTATION_MARK:{this.state=i.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;break}case s.NULL:{this._err(d.unexpectedNullCharacter),a.systemId+=m;break}case s.GREATER_THAN_SIGN:{this._err(d.abruptDoctypeSystemIdentifier),a.forceQuirks=!0,this.emitCurrentDoctype(a),this.state=i.DATA;break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:a.systemId+=String.fromCodePoint(t)}}_stateDoctypeSystemIdentifierSingleQuoted(t){let a=this.currentToken;switch(t){case s.APOSTROPHE:{this.state=i.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;break}case s.NULL:{this._err(d.unexpectedNullCharacter),a.systemId+=m;break}case s.GREATER_THAN_SIGN:{this._err(d.abruptDoctypeSystemIdentifier),a.forceQuirks=!0,this.emitCurrentDoctype(a),this.state=i.DATA;break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:a.systemId+=String.fromCodePoint(t)}}_stateAfterDoctypeSystemIdentifier(t){let a=this.currentToken;switch(t){case s.SPACE:case s.LINE_FEED:case s.TABULATION:case s.FORM_FEED:break;case s.GREATER_THAN_SIGN:{this.emitCurrentDoctype(a),this.state=i.DATA;break}case s.EOF:{this._err(d.eofInDoctype),a.forceQuirks=!0,this.emitCurrentDoctype(a),this._emitEOFToken();break}default:this._err(d.unexpectedCharacterAfterDoctypeSystemIdentifier),this.state=i.BOGUS_DOCTYPE,this._stateBogusDoctype(t)}}_stateBogusDoctype(t){let a=this.currentToken;switch(t){case s.GREATER_THAN_SIGN:{this.emitCurrentDoctype(a),this.state=i.DATA;break}case s.NULL:{this._err(d.unexpectedNullCharacter);break}case s.EOF:{this.emitCurrentDoctype(a),this._emitEOFToken();break}default:}}_stateCdataSection(t){switch(t){case s.RIGHT_SQUARE_BRACKET:{this.state=i.CDATA_SECTION_BRACKET;break}case s.EOF:{this._err(d.eofInCdata),this._emitEOFToken();break}default:this._emitCodePoint(t)}}_stateCdataSectionBracket(t){t===s.RIGHT_SQUARE_BRACKET?this.state=i.CDATA_SECTION_END:(this._emitChars("]"),this.state=i.CDATA_SECTION,this._stateCdataSection(t))}_stateCdataSectionEnd(t){switch(t){case s.GREATER_THAN_SIGN:{this.state=i.DATA;break}case s.RIGHT_SQUARE_BRACKET:{this._emitChars("]");break}default:this._emitChars("]]"),this.state=i.CDATA_SECTION,this._stateCdataSection(t)}}_stateCharacterReference(){let t=this.entityDecoder.write(this.preprocessor.html,this.preprocessor.pos);if(t<0)if(this.preprocessor.lastChunkWritten)t=this.entityDecoder.end();else{this.active=!1,this.preprocessor.pos=this.preprocessor.html.length-1,this.consumedAfterSnapshot=0,this.preprocessor.endOfChunkHit=!0;return}t===0?(this.preprocessor.pos=this.entityStartPos,this._flushCodePointConsumedAsCharacterReference(s.AMPERSAND),this.state=!this._isCharacterReferenceInAttribute()&&Me(this.preprocessor.peek(1))?i.AMBIGUOUS_AMPERSAND:this.returnState):this.state=this.returnState}_stateAmbiguousAmpersand(t){Me(t)?this._flushCodePointConsumedAsCharacterReference(t):(t===s.SEMICOLON&&this._err(d.unknownNamedCharacterReference),this.state=this.returnState,this._callState(t))}};var Fe=new Set([u.DD,u.DT,u.LI,u.OPTGROUP,u.OPTION,u.P,u.RB,u.RP,u.RT,u.RTC]),He=new Set([...Fe,u.CAPTION,u.COLGROUP,u.TBODY,u.TD,u.TFOOT,u.TH,u.THEAD,u.TR]),se=new Set([u.APPLET,u.CAPTION,u.HTML,u.MARQUEE,u.OBJECT,u.TABLE,u.TD,u.TEMPLATE,u.TH]),yt=new Set([...se,u.OL,u.UL]),wt=new Set([...se,u.BUTTON]),ke=new Set([u.ANNOTATION_XML,u.MI,u.MN,u.MO,u.MS,u.MTEXT]),Ue=new Set([u.DESC,u.FOREIGN_OBJECT,u.TITLE]),Yt=new Set([u.TR,u.TEMPLATE,u.HTML]),vt=new Set([u.TBODY,u.TFOOT,u.THEAD,u.TEMPLATE,u.HTML]),Qt=new Set([u.TABLE,u.TEMPLATE,u.HTML]),Gt=new Set([u.TD,u.TH]),re=class{get currentTmplContentOrNode(){return this._isInTemplate()?this.treeAdapter.getTemplateContent(this.current):this.current}constructor(t,a,r){this.treeAdapter=a,this.handler=r,this.items=[],this.tagIDs=[],this.stackTop=-1,this.tmplCount=0,this.currentTagId=u.UNKNOWN,this.current=t}_indexOf(t){return this.items.lastIndexOf(t,this.stackTop)}_isInTemplate(){return this.currentTagId===u.TEMPLATE&&this.treeAdapter.getNamespaceURI(this.current)===E.HTML}_updateCurrentElement(){this.current=this.items[this.stackTop],this.currentTagId=this.tagIDs[this.stackTop]}push(t,a){this.stackTop++,this.items[this.stackTop]=t,this.current=t,this.tagIDs[this.stackTop]=a,this.currentTagId=a,this._isInTemplate()&&this.tmplCount++,this.handler.onItemPush(t,a,!0)}pop(){let t=this.current;this.tmplCount>0&&this._isInTemplate()&&this.tmplCount--,this.stackTop--,this._updateCurrentElement(),this.handler.onItemPop(t,!0)}replace(t,a){let r=this._indexOf(t);this.items[r]=a,r===this.stackTop&&(this.current=a)}insertAfter(t,a,r){let o=this._indexOf(t)+1;this.items.splice(o,0,a),this.tagIDs.splice(o,0,r),this.stackTop++,o===this.stackTop&&this._updateCurrentElement(),this.current&&this.currentTagId!==void 0&&this.handler.onItemPush(this.current,this.currentTagId,o===this.stackTop)}popUntilTagNamePopped(t){let a=this.stackTop+1;do a=this.tagIDs.lastIndexOf(t,a-1);while(a>0&&this.treeAdapter.getNamespaceURI(this.items[a])!==E.HTML);this.shortenToLength(Math.max(a,0))}shortenToLength(t){for(;this.stackTop>=t;){let a=this.current;this.tmplCount>0&&this._isInTemplate()&&(this.tmplCount-=1),this.stackTop--,this._updateCurrentElement(),this.handler.onItemPop(a,this.stackTop<t)}}popUntilElementPopped(t){let a=this._indexOf(t);this.shortenToLength(Math.max(a,0))}popUntilPopped(t,a){let r=this._indexOfTagNames(t,a);this.shortenToLength(Math.max(r,0))}popUntilNumberedHeaderPopped(){this.popUntilPopped(U,E.HTML)}popUntilTableCellPopped(){this.popUntilPopped(Gt,E.HTML)}popAllUpToHtmlElement(){this.tmplCount=0,this.shortenToLength(1)}_indexOfTagNames(t,a){for(let r=this.stackTop;r>=0;r--)if(t.has(this.tagIDs[r])&&this.treeAdapter.getNamespaceURI(this.items[r])===a)return r;return-1}clearBackTo(t,a){let r=this._indexOfTagNames(t,a);this.shortenToLength(r+1)}clearBackToTableContext(){this.clearBackTo(Qt,E.HTML)}clearBackToTableBodyContext(){this.clearBackTo(vt,E.HTML)}clearBackToTableRowContext(){this.clearBackTo(Yt,E.HTML)}remove(t){let a=this._indexOf(t);a>=0&&(a===this.stackTop?this.pop():(this.items.splice(a,1),this.tagIDs.splice(a,1),this.stackTop--,this._updateCurrentElement(),this.handler.onItemPop(t,!1)))}tryPeekProperlyNestedBodyElement(){return this.stackTop>=1&&this.tagIDs[1]===u.BODY?this.items[1]:null}contains(t){return this._indexOf(t)>-1}getCommonAncestor(t){let a=this._indexOf(t)-1;return a>=0?this.items[a]:null}isRootHtmlElementCurrent(){return this.stackTop===0&&this.tagIDs[0]===u.HTML}hasInDynamicScope(t,a){for(let r=this.stackTop;r>=0;r--){let o=this.tagIDs[r];switch(this.treeAdapter.getNamespaceURI(this.items[r])){case E.HTML:{if(o===t)return!0;if(a.has(o))return!1;break}case E.SVG:{if(Ue.has(o))return!1;break}case E.MATHML:{if(ke.has(o))return!1;break}}}return!0}hasInScope(t){return this.hasInDynamicScope(t,se)}hasInListItemScope(t){return this.hasInDynamicScope(t,yt)}hasInButtonScope(t){return this.hasInDynamicScope(t,wt)}hasNumberedHeaderInScope(){for(let t=this.stackTop;t>=0;t--){let a=this.tagIDs[t];switch(this.treeAdapter.getNamespaceURI(this.items[t])){case E.HTML:{if(U.has(a))return!0;if(se.has(a))return!1;break}case E.SVG:{if(Ue.has(a))return!1;break}case E.MATHML:{if(ke.has(a))return!1;break}}}return!0}hasInTableScope(t){for(let a=this.stackTop;a>=0;a--)if(this.treeAdapter.getNamespaceURI(this.items[a])===E.HTML)switch(this.tagIDs[a]){case t:return!0;case u.TABLE:case u.HTML:return!1}return!0}hasTableBodyContextInTableScope(){for(let t=this.stackTop;t>=0;t--)if(this.treeAdapter.getNamespaceURI(this.items[t])===E.HTML)switch(this.tagIDs[t]){case u.TBODY:case u.THEAD:case u.TFOOT:return!0;case u.TABLE:case u.HTML:return!1}return!0}hasInSelectScope(t){for(let a=this.stackTop;a>=0;a--)if(this.treeAdapter.getNamespaceURI(this.items[a])===E.HTML)switch(this.tagIDs[a]){case t:return!0;case u.OPTION:case u.OPTGROUP:break;default:return!1}return!0}generateImpliedEndTags(){for(;this.currentTagId!==void 0&&Fe.has(this.currentTagId);)this.pop()}generateImpliedEndTagsThoroughly(){for(;this.currentTagId!==void 0&&He.has(this.currentTagId);)this.pop()}generateImpliedEndTagsWithExclusion(t){for(;this.currentTagId!==void 0&&this.currentTagId!==t&&He.has(this.currentTagId);)this.pop()}};var p;(function(e){e[e.Marker=0]="Marker",e[e.Element=1]="Element"})(p||(p={}));var ye={type:p.Marker},ie=class{constructor(t){this.treeAdapter=t,this.entries=[],this.bookmark=null}_getNoahArkConditionCandidates(t,a){let r=[],o=a.length,h=this.treeAdapter.getTagName(t),l=this.treeAdapter.getNamespaceURI(t);for(let _=0;_<this.entries.length;_++){let b=this.entries[_];if(b.type===p.Marker)break;let{element:g}=b;if(this.treeAdapter.getTagName(g)===h&&this.treeAdapter.getNamespaceURI(g)===l){let z=this.treeAdapter.getAttrList(g);z.length===o&&r.push({idx:_,attrs:z})}}return r}_ensureNoahArkCondition(t){if(this.entries.length<3)return;let a=this.treeAdapter.getAttrList(t),r=this._getNoahArkConditionCandidates(t,a);if(r.length<3)return;let o=new Map(a.map(l=>[l.name,l.value])),h=0;for(let l=0;l<r.length;l++){let _=r[l];_.attrs.every(b=>o.get(b.name)===b.value)&&(h+=1,h>=3&&this.entries.splice(_.idx,1))}}insertMarker(){this.entries.unshift(ye)}pushElement(t,a){this._ensureNoahArkCondition(t),this.entries.unshift({type:p.Element,element:t,token:a})}insertElementAfterBookmark(t,a){let r=this.entries.indexOf(this.bookmark);this.entries.splice(r,0,{type:p.Element,element:t,token:a})}removeEntry(t){let a=this.entries.indexOf(t);a!==-1&&this.entries.splice(a,1)}clearToLastMarker(){let t=this.entries.indexOf(ye);t===-1?this.entries.length=0:this.entries.splice(0,t+1)}getElementEntryInScopeWithTagName(t){let a=this.entries.find(r=>r.type===p.Marker||this.treeAdapter.getTagName(r.element)===t);return a&&a.type===p.Element?a:null}getElementEntry(t){return this.entries.find(a=>a.type===p.Element&&a.element===t)}};var L={createDocument(){return{nodeName:"#document",mode:S.NO_QUIRKS,childNodes:[]}},createDocumentFragment(){return{nodeName:"#document-fragment",childNodes:[]}},createElement(e,t,a){return{nodeName:e,tagName:e,attrs:a,namespaceURI:t,childNodes:[],parentNode:null}},createCommentNode(e){return{nodeName:"#comment",data:e,parentNode:null}},createTextNode(e){return{nodeName:"#text",value:e,parentNode:null}},appendChild(e,t){e.childNodes.push(t),t.parentNode=e},insertBefore(e,t,a){let r=e.childNodes.indexOf(a);e.childNodes.splice(r,0,t),t.parentNode=e},setTemplateContent(e,t){e.content=t},getTemplateContent(e){return e.content},setDocumentType(e,t,a,r){let o=e.childNodes.find(h=>h.nodeName==="#documentType");if(o)o.name=t,o.publicId=a,o.systemId=r;else{let h={nodeName:"#documentType",name:t,publicId:a,systemId:r,parentNode:null};L.appendChild(e,h)}},setDocumentMode(e,t){e.mode=t},getDocumentMode(e){return e.mode},detachNode(e){if(e.parentNode){let t=e.parentNode.childNodes.indexOf(e);e.parentNode.childNodes.splice(t,1),e.parentNode=null}},insertText(e,t){if(e.childNodes.length>0){let a=e.childNodes[e.childNodes.length-1];if(L.isTextNode(a)){a.value+=t;return}}L.appendChild(e,L.createTextNode(t))},insertTextBefore(e,t,a){let r=e.childNodes[e.childNodes.indexOf(a)-1];r&&L.isTextNode(r)?r.value+=t:L.insertBefore(e,L.createTextNode(t),a)},adoptAttributes(e,t){let a=new Set(e.attrs.map(r=>r.name));for(let r=0;r<t.length;r++)a.has(t[r].name)||e.attrs.push(t[r])},getFirstChild(e){return e.childNodes[0]},getChildNodes(e){return e.childNodes},getParentNode(e){return e.parentNode},getAttrList(e){return e.attrs},getTagName(e){return e.tagName},getNamespaceURI(e){return e.namespaceURI},getTextNodeContent(e){return e.value},getCommentNodeContent(e){return e.data},getDocumentTypeNodeName(e){return e.name},getDocumentTypeNodePublicId(e){return e.publicId},getDocumentTypeNodeSystemId(e){return e.systemId},isTextNode(e){return e.nodeName==="#text"},isCommentNode(e){return e.nodeName==="#comment"},isDocumentTypeNode(e){return e.nodeName==="#documentType"},isElementNode(e){return Object.prototype.hasOwnProperty.call(e,"tagName")},setNodeSourceCodeLocation(e,t){e.sourceCodeLocation=t},getNodeSourceCodeLocation(e){return e.sourceCodeLocation},updateNodeSourceCodeLocation(e,t){e.sourceCodeLocation={...e.sourceCodeLocation,...t}}};var Ye="html",Wt="about:legacy-compat",qt="http://www.ibm.com/data/dtd/v11/ibmxhtml1-transitional.dtd",ve=["+//silmaril//dtd html pro v0r11 19970101//","-//as//dtd html 3.0 aswedit + extensions//","-//advasoft ltd//dtd html 3.0 aswedit + extensions//","-//ietf//dtd html 2.0 level 1//","-//ietf//dtd html 2.0 level 2//","-//ietf//dtd html 2.0 strict level 1//","-//ietf//dtd html 2.0 strict level 2//","-//ietf//dtd html 2.0 strict//","-//ietf//dtd html 2.0//","-//ietf//dtd html 2.1e//","-//ietf//dtd html 3.0//","-//ietf//dtd html 3.2 final//","-//ietf//dtd html 3.2//","-//ietf//dtd html 3//","-//ietf//dtd html level 0//","-//ietf//dtd html level 1//","-//ietf//dtd html level 2//","-//ietf//dtd html level 3//","-//ietf//dtd html strict level 0//","-//ietf//dtd html strict level 1//","-//ietf//dtd html strict level 2//","-//ietf//dtd html strict level 3//","-//ietf//dtd html strict//","-//ietf//dtd html//","-//metrius//dtd metrius presentational//","-//microsoft//dtd internet explorer 2.0 html strict//","-//microsoft//dtd internet explorer 2.0 html//","-//microsoft//dtd internet explorer 2.0 tables//","-//microsoft//dtd internet explorer 3.0 html strict//","-//microsoft//dtd internet explorer 3.0 html//","-//microsoft//dtd internet explorer 3.0 tables//","-//netscape comm. corp.//dtd html//","-//netscape comm. corp.//dtd strict html//","-//o'reilly and associates//dtd html 2.0//","-//o'reilly and associates//dtd html extended 1.0//","-//o'reilly and associates//dtd html extended relaxed 1.0//","-//sq//dtd html 2.0 hotmetal + extensions//","-//softquad software//dtd hotmetal pro 6.0::19990601::extensions to html 4.0//","-//softquad//dtd hotmetal pro 4.0::19971010::extensions to html 4.0//","-//spyglass//dtd html 2.0 extended//","-//sun microsystems corp.//dtd hotjava html//","-//sun microsystems corp.//dtd hotjava strict html//","-//w3c//dtd html 3 1995-03-24//","-//w3c//dtd html 3.2 draft//","-//w3c//dtd html 3.2 final//","-//w3c//dtd html 3.2//","-//w3c//dtd html 3.2s draft//","-//w3c//dtd html 4.0 frameset//","-//w3c//dtd html 4.0 transitional//","-//w3c//dtd html experimental 19960712//","-//w3c//dtd html experimental 970421//","-//w3c//dtd w3 html//","-//w3o//dtd w3 html 3.0//","-//webtechs//dtd mozilla html 2.0//","-//webtechs//dtd mozilla html//"],Xt=[...ve,"-//w3c//dtd html 4.01 frameset//","-//w3c//dtd html 4.01 transitional//"],Kt=new Set(["-//w3o//dtd w3 html strict 3.0//en//","-/w3c/dtd html 4.0 transitional/en","html"]),Qe=["-//w3c//dtd xhtml 1.0 frameset//","-//w3c//dtd xhtml 1.0 transitional//"],Vt=[...Qe,"-//w3c//dtd html 4.01 frameset//","-//w3c//dtd html 4.01 transitional//"];function we(e,t){return t.some(a=>e.startsWith(a))}function Ge(e){return e.name===Ye&&e.publicId===null&&(e.systemId===null||e.systemId===Wt)}function We(e){if(e.name!==Ye)return S.QUIRKS;let{systemId:t}=e;if(t&&t.toLowerCase()===qt)return S.QUIRKS;let{publicId:a}=e;if(a!==null){if(a=a.toLowerCase(),Kt.has(a))return S.QUIRKS;let r=t===null?Xt:ve;if(we(a,r))return S.QUIRKS;if(r=t===null?Qe:Vt,we(a,r))return S.LIMITED_QUIRKS}return S.NO_QUIRKS}var qe={TEXT_HTML:"text/html",APPLICATION_XML:"application/xhtml+xml"},jt="definitionurl",Jt="definitionURL",$t=new Map(["attributeName","attributeType","baseFrequency","baseProfile","calcMode","clipPathUnits","diffuseConstant","edgeMode","filterUnits","glyphRef","gradientTransform","gradientUnits","kernelMatrix","kernelUnitLength","keyPoints","keySplines","keyTimes","lengthAdjust","limitingConeAngle","markerHeight","markerUnits","markerWidth","maskContentUnits","maskUnits","numOctaves","pathLength","patternContentUnits","patternTransform","patternUnits","pointsAtX","pointsAtY","pointsAtZ","preserveAlpha","preserveAspectRatio","primitiveUnits","refX","refY","repeatCount","repeatDur","requiredExtensions","requiredFeatures","specularConstant","specularExponent","spreadMethod","startOffset","stdDeviation","stitchTiles","surfaceScale","systemLanguage","tableValues","targetX","targetY","textLength","viewBox","viewTarget","xChannelSelector","yChannelSelector","zoomAndPan"].map(e=>[e.toLowerCase(),e])),Zt=new Map([["xlink:actuate",{prefix:"xlink",name:"actuate",namespace:E.XLINK}],["xlink:arcrole",{prefix:"xlink",name:"arcrole",namespace:E.XLINK}],["xlink:href",{prefix:"xlink",name:"href",namespace:E.XLINK}],["xlink:role",{prefix:"xlink",name:"role",namespace:E.XLINK}],["xlink:show",{prefix:"xlink",name:"show",namespace:E.XLINK}],["xlink:title",{prefix:"xlink",name:"title",namespace:E.XLINK}],["xlink:type",{prefix:"xlink",name:"type",namespace:E.XLINK}],["xml:lang",{prefix:"xml",name:"lang",namespace:E.XML}],["xml:space",{prefix:"xml",name:"space",namespace:E.XML}],["xmlns",{prefix:"",name:"xmlns",namespace:E.XMLNS}],["xmlns:xlink",{prefix:"xmlns",name:"xlink",namespace:E.XMLNS}]]),eu=new Map(["altGlyph","altGlyphDef","altGlyphItem","animateColor","animateMotion","animateTransform","clipPath","feBlend","feColorMatrix","feComponentTransfer","feComposite","feConvolveMatrix","feDiffuseLighting","feDisplacementMap","feDistantLight","feFlood","feFuncA","feFuncB","feFuncG","feFuncR","feGaussianBlur","feImage","feMerge","feMergeNode","feMorphology","feOffset","fePointLight","feSpecularLighting","feSpotLight","feTile","feTurbulence","foreignObject","glyphRef","linearGradient","radialGradient","textPath"].map(e=>[e.toLowerCase(),e])),tu=new Set([u.B,u.BIG,u.BLOCKQUOTE,u.BODY,u.BR,u.CENTER,u.CODE,u.DD,u.DIV,u.DL,u.DT,u.EM,u.EMBED,u.H1,u.H2,u.H3,u.H4,u.H5,u.H6,u.HEAD,u.HR,u.I,u.IMG,u.LI,u.LISTING,u.MENU,u.META,u.NOBR,u.OL,u.P,u.PRE,u.RUBY,u.S,u.SMALL,u.SPAN,u.STRONG,u.STRIKE,u.SUB,u.SUP,u.TABLE,u.TT,u.U,u.UL,u.VAR]);function Xe(e){let t=e.tagID;return t===u.FONT&&e.attrs.some(({name:r})=>r===P.COLOR||r===P.SIZE||r===P.FACE)||tu.has(t)}function Ae(e){for(let t=0;t<e.attrs.length;t++)if(e.attrs[t].name===jt){e.attrs[t].name=Jt;break}}function Ne(e){for(let t=0;t<e.attrs.length;t++){let a=$t.get(e.attrs[t].name);a!=null&&(e.attrs[t].name=a)}}function ne(e){for(let t=0;t<e.attrs.length;t++){let a=Zt.get(e.attrs[t].name);a&&(e.attrs[t].prefix=a.prefix,e.attrs[t].name=a.name,e.attrs[t].namespace=a.namespace)}}function Ke(e){let t=eu.get(e.tagName);t!=null&&(e.tagName=t,e.tagID=B(e.tagName))}function uu(e,t){return t===E.MATHML&&(e===u.MI||e===u.MO||e===u.MN||e===u.MS||e===u.MTEXT)}function au(e,t,a){if(t===E.MATHML&&e===u.ANNOTATION_XML){for(let r=0;r<a.length;r++)if(a[r].name===P.ENCODING){let o=a[r].value.toLowerCase();return o===qe.TEXT_HTML||o===qe.APPLICATION_XML}}return t===E.SVG&&(e===u.FOREIGN_OBJECT||e===u.DESC||e===u.TITLE)}function Ve(e,t,a,r){return(!r||r===E.HTML)&&au(e,t,a)||(!r||r===E.MATHML)&&uu(e,t)}var su="hidden",ru=8,iu=3,n;(function(e){e[e.INITIAL=0]="INITIAL",e[e.BEFORE_HTML=1]="BEFORE_HTML",e[e.BEFORE_HEAD=2]="BEFORE_HEAD",e[e.IN_HEAD=3]="IN_HEAD",e[e.IN_HEAD_NO_SCRIPT=4]="IN_HEAD_NO_SCRIPT",e[e.AFTER_HEAD=5]="AFTER_HEAD",e[e.IN_BODY=6]="IN_BODY",e[e.TEXT=7]="TEXT",e[e.IN_TABLE=8]="IN_TABLE",e[e.IN_TABLE_TEXT=9]="IN_TABLE_TEXT",e[e.IN_CAPTION=10]="IN_CAPTION",e[e.IN_COLUMN_GROUP=11]="IN_COLUMN_GROUP",e[e.IN_TABLE_BODY=12]="IN_TABLE_BODY",e[e.IN_ROW=13]="IN_ROW",e[e.IN_CELL=14]="IN_CELL",e[e.IN_SELECT=15]="IN_SELECT",e[e.IN_SELECT_IN_TABLE=16]="IN_SELECT_IN_TABLE",e[e.IN_TEMPLATE=17]="IN_TEMPLATE",e[e.AFTER_BODY=18]="AFTER_BODY",e[e.IN_FRAMESET=19]="IN_FRAMESET",e[e.AFTER_FRAMESET=20]="AFTER_FRAMESET",e[e.AFTER_AFTER_BODY=21]="AFTER_AFTER_BODY",e[e.AFTER_AFTER_FRAMESET=22]="AFTER_AFTER_FRAMESET"})(n||(n={}));var nu={startLine:-1,startCol:-1,startOffset:-1,endLine:-1,endCol:-1,endOffset:-1},Ze=new Set([u.TABLE,u.TBODY,u.TFOOT,u.THEAD,u.TR]),je={scriptingEnabled:!0,sourceCodeLocationInfo:!1,treeAdapter:L,onParseError:null},X=class{constructor(t,a,r=null,o=null){this.fragmentContext=r,this.scriptHandler=o,this.currentToken=null,this.stopped=!1,this.insertionMode=n.INITIAL,this.originalInsertionMode=n.INITIAL,this.headElement=null,this.formElement=null,this.currentNotInHTML=!1,this.tmplInsertionModeStack=[],this.pendingCharacterTokens=[],this.hasNonWhitespacePendingCharacterToken=!1,this.framesetOk=!0,this.skipNextNewLine=!1,this.fosterParentingEnabled=!1,this.options={...je,...t},this.treeAdapter=this.options.treeAdapter,this.onParseError=this.options.onParseError,this.onParseError&&(this.options.sourceCodeLocationInfo=!0),this.document=a??this.treeAdapter.createDocument(),this.tokenizer=new y(this.options,this),this.activeFormattingElements=new ie(this.treeAdapter),this.fragmentContextID=r?B(this.treeAdapter.getTagName(r)):u.UNKNOWN,this._setContextModes(r??this.document,this.fragmentContextID),this.openElements=new re(this.document,this.treeAdapter,this)}static parse(t,a){let r=new this(a);return r.tokenizer.write(t,!0),r.document}static getFragmentParser(t,a){let r={...je,...a};t??(t=r.treeAdapter.createElement(c.TEMPLATE,E.HTML,[]));let o=r.treeAdapter.createElement("documentmock",E.HTML,[]),h=new this(r,o,t);return h.fragmentContextID===u.TEMPLATE&&h.tmplInsertionModeStack.unshift(n.IN_TEMPLATE),h._initTokenizerForFragmentParsing(),h._insertFakeRootElement(),h._resetInsertionMode(),h._findFormInFragmentContext(),h}getFragment(){let t=this.treeAdapter.getFirstChild(this.document),a=this.treeAdapter.createDocumentFragment();return this._adoptNodes(t,a),a}_err(t,a,r){var o;if(!this.onParseError)return;let h=(o=t.location)!==null&&o!==void 0?o:nu,l={code:a,startLine:h.startLine,startCol:h.startCol,startOffset:h.startOffset,endLine:r?h.startLine:h.endLine,endCol:r?h.startCol:h.endCol,endOffset:r?h.startOffset:h.endOffset};this.onParseError(l)}onItemPush(t,a,r){var o,h;(h=(o=this.treeAdapter).onItemPush)===null||h===void 0||h.call(o,t),r&&this.openElements.stackTop>0&&this._setContextModes(t,a)}onItemPop(t,a){var r,o;if(this.options.sourceCodeLocationInfo&&this._setEndLocation(t,this.currentToken),(o=(r=this.treeAdapter).onItemPop)===null||o===void 0||o.call(r,t,this.openElements.current),a){let h,l;this.openElements.stackTop===0&&this.fragmentContext?(h=this.fragmentContext,l=this.fragmentContextID):{current:h,currentTagId:l}=this.openElements,this._setContextModes(h,l)}}_setContextModes(t,a){let r=t===this.document||t&&this.treeAdapter.getNamespaceURI(t)===E.HTML;this.currentNotInHTML=!r,this.tokenizer.inForeignNode=!r&&t!==void 0&&a!==void 0&&!this._isIntegrationPoint(a,t)}_switchToTextParsing(t,a){this._insertElement(t,E.HTML),this.tokenizer.state=a,this.originalInsertionMode=this.insertionMode,this.insertionMode=n.TEXT}switchToPlaintextParsing(){this.insertionMode=n.TEXT,this.originalInsertionMode=n.IN_BODY,this.tokenizer.state=I.PLAINTEXT}_getAdjustedCurrentElement(){return this.openElements.stackTop===0&&this.fragmentContext?this.fragmentContext:this.openElements.current}_findFormInFragmentContext(){let t=this.fragmentContext;for(;t;){if(this.treeAdapter.getTagName(t)===c.FORM){this.formElement=t;break}t=this.treeAdapter.getParentNode(t)}}_initTokenizerForFragmentParsing(){if(!(!this.fragmentContext||this.treeAdapter.getNamespaceURI(this.fragmentContext)!==E.HTML))switch(this.fragmentContextID){case u.TITLE:case u.TEXTAREA:{this.tokenizer.state=I.RCDATA;break}case u.STYLE:case u.XMP:case u.IFRAME:case u.NOEMBED:case u.NOFRAMES:case u.NOSCRIPT:{this.tokenizer.state=I.RAWTEXT;break}case u.SCRIPT:{this.tokenizer.state=I.SCRIPT_DATA;break}case u.PLAINTEXT:{this.tokenizer.state=I.PLAINTEXT;break}default:}}_setDocumentType(t){let a=t.name||"",r=t.publicId||"",o=t.systemId||"";if(this.treeAdapter.setDocumentType(this.document,a,r,o),t.location){let l=this.treeAdapter.getChildNodes(this.document).find(_=>this.treeAdapter.isDocumentTypeNode(_));l&&this.treeAdapter.setNodeSourceCodeLocation(l,t.location)}}_attachElementToTree(t,a){if(this.options.sourceCodeLocationInfo){let r=a&&{...a,startTag:a};this.treeAdapter.setNodeSourceCodeLocation(t,r)}if(this._shouldFosterParentOnInsertion())this._fosterParentElement(t);else{let r=this.openElements.currentTmplContentOrNode;this.treeAdapter.appendChild(r??this.document,t)}}_appendElement(t,a){let r=this.treeAdapter.createElement(t.tagName,a,t.attrs);this._attachElementToTree(r,t.location)}_insertElement(t,a){let r=this.treeAdapter.createElement(t.tagName,a,t.attrs);this._attachElementToTree(r,t.location),this.openElements.push(r,t.tagID)}_insertFakeElement(t,a){let r=this.treeAdapter.createElement(t,E.HTML,[]);this._attachElementToTree(r,null),this.openElements.push(r,a)}_insertTemplate(t){let a=this.treeAdapter.createElement(t.tagName,E.HTML,t.attrs),r=this.treeAdapter.createDocumentFragment();this.treeAdapter.setTemplateContent(a,r),this._attachElementToTree(a,t.location),this.openElements.push(a,t.tagID),this.options.sourceCodeLocationInfo&&this.treeAdapter.setNodeSourceCodeLocation(r,null)}_insertFakeRootElement(){let t=this.treeAdapter.createElement(c.HTML,E.HTML,[]);this.options.sourceCodeLocationInfo&&this.treeAdapter.setNodeSourceCodeLocation(t,null),this.treeAdapter.appendChild(this.openElements.current,t),this.openElements.push(t,u.HTML)}_appendCommentNode(t,a){let r=this.treeAdapter.createCommentNode(t.data);this.treeAdapter.appendChild(a,r),this.options.sourceCodeLocationInfo&&this.treeAdapter.setNodeSourceCodeLocation(r,t.location)}_insertCharacters(t){let a,r;if(this._shouldFosterParentOnInsertion()?({parent:a,beforeElement:r}=this._findFosterParentingLocation(),r?this.treeAdapter.insertTextBefore(a,t.chars,r):this.treeAdapter.insertText(a,t.chars)):(a=this.openElements.currentTmplContentOrNode,this.treeAdapter.insertText(a,t.chars)),!t.location)return;let o=this.treeAdapter.getChildNodes(a),h=r?o.lastIndexOf(r):o.length,l=o[h-1];if(this.treeAdapter.getNodeSourceCodeLocation(l)){let{endLine:b,endCol:g,endOffset:z}=t.location;this.treeAdapter.updateNodeSourceCodeLocation(l,{endLine:b,endCol:g,endOffset:z})}else this.options.sourceCodeLocationInfo&&this.treeAdapter.setNodeSourceCodeLocation(l,t.location)}_adoptNodes(t,a){for(let r=this.treeAdapter.getFirstChild(t);r;r=this.treeAdapter.getFirstChild(t))this.treeAdapter.detachNode(r),this.treeAdapter.appendChild(a,r)}_setEndLocation(t,a){if(this.treeAdapter.getNodeSourceCodeLocation(t)&&a.location){let r=a.location,o=this.treeAdapter.getTagName(t),h=a.type===f.END_TAG&&o===a.tagName?{endTag:{...r},endLine:r.endLine,endCol:r.endCol,endOffset:r.endOffset}:{endLine:r.startLine,endCol:r.startCol,endOffset:r.startOffset};this.treeAdapter.updateNodeSourceCodeLocation(t,h)}}shouldProcessStartTagTokenInForeignContent(t){if(!this.currentNotInHTML)return!1;let a,r;return this.openElements.stackTop===0&&this.fragmentContext?(a=this.fragmentContext,r=this.fragmentContextID):{current:a,currentTagId:r}=this.openElements,t.tagID===u.SVG&&this.treeAdapter.getTagName(a)===c.ANNOTATION_XML&&this.treeAdapter.getNamespaceURI(a)===E.MATHML?!1:this.tokenizer.inForeignNode||(t.tagID===u.MGLYPH||t.tagID===u.MALIGNMARK)&&r!==void 0&&!this._isIntegrationPoint(r,a,E.HTML)}_processToken(t){switch(t.type){case f.CHARACTER:{this.onCharacter(t);break}case f.NULL_CHARACTER:{this.onNullCharacter(t);break}case f.COMMENT:{this.onComment(t);break}case f.DOCTYPE:{this.onDoctype(t);break}case f.START_TAG:{this._processStartTag(t);break}case f.END_TAG:{this.onEndTag(t);break}case f.EOF:{this.onEof(t);break}case f.WHITESPACE_CHARACTER:{this.onWhitespaceCharacter(t);break}}}_isIntegrationPoint(t,a,r){let o=this.treeAdapter.getNamespaceURI(a),h=this.treeAdapter.getAttrList(a);return Ve(t,o,h,r)}_reconstructActiveFormattingElements(){let t=this.activeFormattingElements.entries.length;if(t){let a=this.activeFormattingElements.entries.findIndex(o=>o.type===p.Marker||this.openElements.contains(o.element)),r=a===-1?t-1:a-1;for(let o=r;o>=0;o--){let h=this.activeFormattingElements.entries[o];this._insertElement(h.token,this.treeAdapter.getNamespaceURI(h.element)),h.element=this.openElements.current}}}_closeTableCell(){this.openElements.generateImpliedEndTags(),this.openElements.popUntilTableCellPopped(),this.activeFormattingElements.clearToLastMarker(),this.insertionMode=n.IN_ROW}_closePElement(){this.openElements.generateImpliedEndTagsWithExclusion(u.P),this.openElements.popUntilTagNamePopped(u.P)}_resetInsertionMode(){for(let t=this.openElements.stackTop;t>=0;t--)switch(t===0&&this.fragmentContext?this.fragmentContextID:this.openElements.tagIDs[t]){case u.TR:{this.insertionMode=n.IN_ROW;return}case u.TBODY:case u.THEAD:case u.TFOOT:{this.insertionMode=n.IN_TABLE_BODY;return}case u.CAPTION:{this.insertionMode=n.IN_CAPTION;return}case u.COLGROUP:{this.insertionMode=n.IN_COLUMN_GROUP;return}case u.TABLE:{this.insertionMode=n.IN_TABLE;return}case u.BODY:{this.insertionMode=n.IN_BODY;return}case u.FRAMESET:{this.insertionMode=n.IN_FRAMESET;return}case u.SELECT:{this._resetInsertionModeForSelect(t);return}case u.TEMPLATE:{this.insertionMode=this.tmplInsertionModeStack[0];return}case u.HTML:{this.insertionMode=this.headElement?n.AFTER_HEAD:n.BEFORE_HEAD;return}case u.TD:case u.TH:{if(t>0){this.insertionMode=n.IN_CELL;return}break}case u.HEAD:{if(t>0){this.insertionMode=n.IN_HEAD;return}break}}this.insertionMode=n.IN_BODY}_resetInsertionModeForSelect(t){if(t>0)for(let a=t-1;a>0;a--){let r=this.openElements.tagIDs[a];if(r===u.TEMPLATE)break;if(r===u.TABLE){this.insertionMode=n.IN_SELECT_IN_TABLE;return}}this.insertionMode=n.IN_SELECT}_isElementCausesFosterParenting(t){return Ze.has(t)}_shouldFosterParentOnInsertion(){return this.fosterParentingEnabled&&this.openElements.currentTagId!==void 0&&this._isElementCausesFosterParenting(this.openElements.currentTagId)}_findFosterParentingLocation(){for(let t=this.openElements.stackTop;t>=0;t--){let a=this.openElements.items[t];switch(this.openElements.tagIDs[t]){case u.TEMPLATE:{if(this.treeAdapter.getNamespaceURI(a)===E.HTML)return{parent:this.treeAdapter.getTemplateContent(a),beforeElement:null};break}case u.TABLE:{let r=this.treeAdapter.getParentNode(a);return r?{parent:r,beforeElement:a}:{parent:this.openElements.items[t-1],beforeElement:null}}default:}}return{parent:this.openElements.items[0],beforeElement:null}}_fosterParentElement(t){let a=this._findFosterParentingLocation();a.beforeElement?this.treeAdapter.insertBefore(a.parent,t,a.beforeElement):this.treeAdapter.appendChild(a.parent,t)}_isSpecialElement(t,a){let r=this.treeAdapter.getNamespaceURI(t);return Pe[r].has(a)}onCharacter(t){if(this.skipNextNewLine=!1,this.tokenizer.inForeignNode){Fa(this,t);return}switch(this.insertionMode){case n.INITIAL:{w(this,t);break}case n.BEFORE_HTML:{v(this,t);break}case n.BEFORE_HEAD:{Q(this,t);break}case n.IN_HEAD:{G(this,t);break}case n.IN_HEAD_NO_SCRIPT:{W(this,t);break}case n.AFTER_HEAD:{q(this,t);break}case n.IN_BODY:case n.IN_CAPTION:case n.IN_CELL:case n.IN_TEMPLATE:{tt(this,t);break}case n.TEXT:case n.IN_SELECT:case n.IN_SELECT_IN_TABLE:{this._insertCharacters(t);break}case n.IN_TABLE:case n.IN_TABLE_BODY:case n.IN_ROW:{Ie(this,t);break}case n.IN_TABLE_TEXT:{nt(this,t);break}case n.IN_COLUMN_GROUP:{oe(this,t);break}case n.AFTER_BODY:{de(this,t);break}case n.AFTER_AFTER_BODY:{ce(this,t);break}default:}}onNullCharacter(t){if(this.skipNextNewLine=!1,this.tokenizer.inForeignNode){Ua(this,t);return}switch(this.insertionMode){case n.INITIAL:{w(this,t);break}case n.BEFORE_HTML:{v(this,t);break}case n.BEFORE_HEAD:{Q(this,t);break}case n.IN_HEAD:{G(this,t);break}case n.IN_HEAD_NO_SCRIPT:{W(this,t);break}case n.AFTER_HEAD:{q(this,t);break}case n.TEXT:{this._insertCharacters(t);break}case n.IN_TABLE:case n.IN_TABLE_BODY:case n.IN_ROW:{Ie(this,t);break}case n.IN_COLUMN_GROUP:{oe(this,t);break}case n.AFTER_BODY:{de(this,t);break}case n.AFTER_AFTER_BODY:{ce(this,t);break}default:}}onComment(t){if(this.skipNextNewLine=!1,this.currentNotInHTML){Ce(this,t);return}switch(this.insertionMode){case n.INITIAL:case n.BEFORE_HTML:case n.BEFORE_HEAD:case n.IN_HEAD:case n.IN_HEAD_NO_SCRIPT:case n.AFTER_HEAD:case n.IN_BODY:case n.IN_TABLE:case n.IN_CAPTION:case n.IN_COLUMN_GROUP:case n.IN_TABLE_BODY:case n.IN_ROW:case n.IN_CELL:case n.IN_SELECT:case n.IN_SELECT_IN_TABLE:case n.IN_TEMPLATE:case n.IN_FRAMESET:case n.AFTER_FRAMESET:{Ce(this,t);break}case n.IN_TABLE_TEXT:{Y(this,t);break}case n.AFTER_BODY:{lu(this,t);break}case n.AFTER_AFTER_BODY:case n.AFTER_AFTER_FRAMESET:{fu(this,t);break}default:}}onDoctype(t){switch(this.skipNextNewLine=!1,this.insertionMode){case n.INITIAL:{mu(this,t);break}case n.BEFORE_HEAD:case n.IN_HEAD:case n.IN_HEAD_NO_SCRIPT:case n.AFTER_HEAD:{this._err(t,d.misplacedDoctype);break}case n.IN_TABLE_TEXT:{Y(this,t);break}default:}}onStartTag(t){this.skipNextNewLine=!1,this.currentToken=t,this._processStartTag(t),t.selfClosing&&!t.ackSelfClosing&&this._err(t,d.nonVoidHtmlElementStartTagWithTrailingSolidus)}_processStartTag(t){this.shouldProcessStartTagTokenInForeignContent(t)?ya(this,t):this._startTagOutsideForeignContent(t)}_startTagOutsideForeignContent(t){switch(this.insertionMode){case n.INITIAL:{w(this,t);break}case n.BEFORE_HTML:{_u(this,t);break}case n.BEFORE_HEAD:{Au(this,t);break}case n.IN_HEAD:{R(this,t);break}case n.IN_HEAD_NO_SCRIPT:{Cu(this,t);break}case n.AFTER_HEAD:{Su(this,t);break}case n.IN_BODY:{C(this,t);break}case n.IN_TABLE:{k(this,t);break}case n.IN_TABLE_TEXT:{Y(this,t);break}case n.IN_CAPTION:{Na(this,t);break}case n.IN_COLUMN_GROUP:{Le(this,t);break}case n.IN_TABLE_BODY:{he(this,t);break}case n.IN_ROW:{le(this,t);break}case n.IN_CELL:{Oa(this,t);break}case n.IN_SELECT:{dt(this,t);break}case n.IN_SELECT_IN_TABLE:{pa(this,t);break}case n.IN_TEMPLATE:{Ra(this,t);break}case n.AFTER_BODY:{ga(this,t);break}case n.IN_FRAMESET:{Pa(this,t);break}case n.AFTER_FRAMESET:{xa(this,t);break}case n.AFTER_AFTER_BODY:{Ha(this,t);break}case n.AFTER_AFTER_FRAMESET:{ka(this,t);break}default:}}onEndTag(t){this.skipNextNewLine=!1,this.currentToken=t,this.currentNotInHTML?wa(this,t):this._endTagOutsideForeignContent(t)}_endTagOutsideForeignContent(t){switch(this.insertionMode){case n.INITIAL:{w(this,t);break}case n.BEFORE_HTML:{bu(this,t);break}case n.BEFORE_HEAD:{Nu(this,t);break}case n.IN_HEAD:{Iu(this,t);break}case n.IN_HEAD_NO_SCRIPT:{Ou(this,t);break}case n.AFTER_HEAD:{pu(this,t);break}case n.IN_BODY:{Te(this,t);break}case n.TEXT:{da(this,t);break}case n.IN_TABLE:{K(this,t);break}case n.IN_TABLE_TEXT:{Y(this,t);break}case n.IN_CAPTION:{Ia(this,t);break}case n.IN_COLUMN_GROUP:{Ca(this,t);break}case n.IN_TABLE_BODY:{Oe(this,t);break}case n.IN_ROW:{ot(this,t);break}case n.IN_CELL:{Sa(this,t);break}case n.IN_SELECT:{Et(this,t);break}case n.IN_SELECT_IN_TABLE:{La(this,t);break}case n.IN_TEMPLATE:{Da(this,t);break}case n.AFTER_BODY:{ht(this,t);break}case n.IN_FRAMESET:{Ma(this,t);break}case n.AFTER_FRAMESET:{Ba(this,t);break}case n.AFTER_AFTER_BODY:{ce(this,t);break}default:}}onEof(t){switch(this.insertionMode){case n.INITIAL:{w(this,t);break}case n.BEFORE_HTML:{v(this,t);break}case n.BEFORE_HEAD:{Q(this,t);break}case n.IN_HEAD:{G(this,t);break}case n.IN_HEAD_NO_SCRIPT:{W(this,t);break}case n.AFTER_HEAD:{q(this,t);break}case n.IN_BODY:case n.IN_TABLE:case n.IN_CAPTION:case n.IN_COLUMN_GROUP:case n.IN_TABLE_BODY:case n.IN_ROW:case n.IN_CELL:case n.IN_SELECT:case n.IN_SELECT_IN_TABLE:{rt(this,t);break}case n.TEXT:{Ea(this,t);break}case n.IN_TABLE_TEXT:{Y(this,t);break}case n.IN_TEMPLATE:{Tt(this,t);break}case n.AFTER_BODY:case n.IN_FRAMESET:case n.AFTER_FRAMESET:case n.AFTER_AFTER_BODY:case n.AFTER_AFTER_FRAMESET:{pe(this,t);break}default:}}onWhitespaceCharacter(t){if(this.skipNextNewLine&&(this.skipNextNewLine=!1,t.chars.charCodeAt(0)===s.LINE_FEED)){if(t.chars.length===1)return;t.chars=t.chars.substr(1)}if(this.tokenizer.inForeignNode){this._insertCharacters(t);return}switch(this.insertionMode){case n.IN_HEAD:case n.IN_HEAD_NO_SCRIPT:case n.AFTER_HEAD:case n.TEXT:case n.IN_COLUMN_GROUP:case n.IN_SELECT:case n.IN_SELECT_IN_TABLE:case n.IN_FRAMESET:case n.AFTER_FRAMESET:{this._insertCharacters(t);break}case n.IN_BODY:case n.IN_CAPTION:case n.IN_CELL:case n.IN_TEMPLATE:case n.AFTER_BODY:case n.AFTER_AFTER_BODY:case n.AFTER_AFTER_FRAMESET:{et(this,t);break}case n.IN_TABLE:case n.IN_TABLE_BODY:case n.IN_ROW:{Ie(this,t);break}case n.IN_TABLE_TEXT:{it(this,t);break}default:}}};function cu(e,t){let a=e.activeFormattingElements.getElementEntryInScopeWithTagName(t.tagName);return a?e.openElements.contains(a.element)?e.openElements.hasInScope(t.tagID)||(a=null):(e.activeFormattingElements.removeEntry(a),a=null):st(e,t),a}function ou(e,t){let a=null,r=e.openElements.stackTop;for(;r>=0;r--){let o=e.openElements.items[r];if(o===t.element)break;e._isSpecialElement(o,e.openElements.tagIDs[r])&&(a=o)}return a||(e.openElements.shortenToLength(Math.max(r,0)),e.activeFormattingElements.removeEntry(t)),a}function du(e,t,a){let r=t,o=e.openElements.getCommonAncestor(t);for(let h=0,l=o;l!==a;h++,l=o){o=e.openElements.getCommonAncestor(l);let _=e.activeFormattingElements.getElementEntry(l),b=_&&h>=iu;!_||b?(b&&e.activeFormattingElements.removeEntry(_),e.openElements.remove(l)):(l=Eu(e,_),r===t&&(e.activeFormattingElements.bookmark=_),e.treeAdapter.detachNode(r),e.treeAdapter.appendChild(l,r),r=l)}return r}function Eu(e,t){let a=e.treeAdapter.getNamespaceURI(t.element),r=e.treeAdapter.createElement(t.token.tagName,a,t.token.attrs);return e.openElements.replace(t.element,r),t.element=r,r}function Tu(e,t,a){let r=e.treeAdapter.getTagName(t),o=B(r);if(e._isElementCausesFosterParenting(o))e._fosterParentElement(a);else{let h=e.treeAdapter.getNamespaceURI(t);o===u.TEMPLATE&&h===E.HTML&&(t=e.treeAdapter.getTemplateContent(t)),e.treeAdapter.appendChild(t,a)}}function hu(e,t,a){let r=e.treeAdapter.getNamespaceURI(a.element),{token:o}=a,h=e.treeAdapter.createElement(o.tagName,r,o.attrs);e._adoptNodes(t,h),e.treeAdapter.appendChild(t,h),e.activeFormattingElements.insertElementAfterBookmark(h,o),e.activeFormattingElements.removeEntry(a),e.openElements.remove(a.element),e.openElements.insertAfter(t,h,o.tagID)}function Se(e,t){for(let a=0;a<ru;a++){let r=cu(e,t);if(!r)break;let o=ou(e,r);if(!o)break;e.activeFormattingElements.bookmark=r;let h=du(e,o,r.element),l=e.openElements.getCommonAncestor(r.element);e.treeAdapter.detachNode(h),l&&Tu(e,l,h),hu(e,o,r)}}function Ce(e,t){e._appendCommentNode(t,e.openElements.currentTmplContentOrNode)}function lu(e,t){e._appendCommentNode(t,e.openElements.items[0])}function fu(e,t){e._appendCommentNode(t,e.document)}function pe(e,t){if(e.stopped=!0,t.location){let a=e.fragmentContext?0:2;for(let r=e.openElements.stackTop;r>=a;r--)e._setEndLocation(e.openElements.items[r],t);if(!e.fragmentContext&&e.openElements.stackTop>=0){let r=e.openElements.items[0],o=e.treeAdapter.getNodeSourceCodeLocation(r);if(o&&!o.endTag&&(e._setEndLocation(r,t),e.openElements.stackTop>=1)){let h=e.openElements.items[1],l=e.treeAdapter.getNodeSourceCodeLocation(h);l&&!l.endTag&&e._setEndLocation(h,t)}}}}function mu(e,t){e._setDocumentType(t);let a=t.forceQuirks?S.QUIRKS:We(t);Ge(t)||e._err(t,d.nonConformingDoctype),e.treeAdapter.setDocumentMode(e.document,a),e.insertionMode=n.BEFORE_HTML}function w(e,t){e._err(t,d.missingDoctype,!0),e.treeAdapter.setDocumentMode(e.document,S.QUIRKS),e.insertionMode=n.BEFORE_HTML,e._processToken(t)}function _u(e,t){t.tagID===u.HTML?(e._insertElement(t,E.HTML),e.insertionMode=n.BEFORE_HEAD):v(e,t)}function bu(e,t){let a=t.tagID;(a===u.HTML||a===u.HEAD||a===u.BODY||a===u.BR)&&v(e,t)}function v(e,t){e._insertFakeRootElement(),e.insertionMode=n.BEFORE_HEAD,e._processToken(t)}function Au(e,t){switch(t.tagID){case u.HTML:{C(e,t);break}case u.HEAD:{e._insertElement(t,E.HTML),e.headElement=e.openElements.current,e.insertionMode=n.IN_HEAD;break}default:Q(e,t)}}function Nu(e,t){let a=t.tagID;a===u.HEAD||a===u.BODY||a===u.HTML||a===u.BR?Q(e,t):e._err(t,d.endTagWithoutMatchingOpenElement)}function Q(e,t){e._insertFakeElement(c.HEAD,u.HEAD),e.headElement=e.openElements.current,e.insertionMode=n.IN_HEAD,e._processToken(t)}function R(e,t){switch(t.tagID){case u.HTML:{C(e,t);break}case u.BASE:case u.BASEFONT:case u.BGSOUND:case u.LINK:case u.META:{e._appendElement(t,E.HTML),t.ackSelfClosing=!0;break}case u.TITLE:{e._switchToTextParsing(t,I.RCDATA);break}case u.NOSCRIPT:{e.options.scriptingEnabled?e._switchToTextParsing(t,I.RAWTEXT):(e._insertElement(t,E.HTML),e.insertionMode=n.IN_HEAD_NO_SCRIPT);break}case u.NOFRAMES:case u.STYLE:{e._switchToTextParsing(t,I.RAWTEXT);break}case u.SCRIPT:{e._switchToTextParsing(t,I.SCRIPT_DATA);break}case u.TEMPLATE:{e._insertTemplate(t),e.activeFormattingElements.insertMarker(),e.framesetOk=!1,e.insertionMode=n.IN_TEMPLATE,e.tmplInsertionModeStack.unshift(n.IN_TEMPLATE);break}case u.HEAD:{e._err(t,d.misplacedStartTagForHeadElement);break}default:G(e,t)}}function Iu(e,t){switch(t.tagID){case u.HEAD:{e.openElements.pop(),e.insertionMode=n.AFTER_HEAD;break}case u.BODY:case u.BR:case u.HTML:{G(e,t);break}case u.TEMPLATE:{H(e,t);break}default:e._err(t,d.endTagWithoutMatchingOpenElement)}}function H(e,t){e.openElements.tmplCount>0?(e.openElements.generateImpliedEndTagsThoroughly(),e.openElements.currentTagId!==u.TEMPLATE&&e._err(t,d.closingOfElementWithOpenChildElements),e.openElements.popUntilTagNamePopped(u.TEMPLATE),e.activeFormattingElements.clearToLastMarker(),e.tmplInsertionModeStack.shift(),e._resetInsertionMode()):e._err(t,d.endTagWithoutMatchingOpenElement)}function G(e,t){e.openElements.pop(),e.insertionMode=n.AFTER_HEAD,e._processToken(t)}function Cu(e,t){switch(t.tagID){case u.HTML:{C(e,t);break}case u.BASEFONT:case u.BGSOUND:case u.HEAD:case u.LINK:case u.META:case u.NOFRAMES:case u.STYLE:{R(e,t);break}case u.NOSCRIPT:{e._err(t,d.nestedNoscriptInHead);break}default:W(e,t)}}function Ou(e,t){switch(t.tagID){case u.NOSCRIPT:{e.openElements.pop(),e.insertionMode=n.IN_HEAD;break}case u.BR:{W(e,t);break}default:e._err(t,d.endTagWithoutMatchingOpenElement)}}function W(e,t){let a=t.type===f.EOF?d.openElementsLeftAfterEof:d.disallowedContentInNoscriptInHead;e._err(t,a),e.openElements.pop(),e.insertionMode=n.IN_HEAD,e._processToken(t)}function Su(e,t){switch(t.tagID){case u.HTML:{C(e,t);break}case u.BODY:{e._insertElement(t,E.HTML),e.framesetOk=!1,e.insertionMode=n.IN_BODY;break}case u.FRAMESET:{e._insertElement(t,E.HTML),e.insertionMode=n.IN_FRAMESET;break}case u.BASE:case u.BASEFONT:case u.BGSOUND:case u.LINK:case u.META:case u.NOFRAMES:case u.SCRIPT:case u.STYLE:case u.TEMPLATE:case u.TITLE:{e._err(t,d.abandonedHeadElementChild),e.openElements.push(e.headElement,u.HEAD),R(e,t),e.openElements.remove(e.headElement);break}case u.HEAD:{e._err(t,d.misplacedStartTagForHeadElement);break}default:q(e,t)}}function pu(e,t){switch(t.tagID){case u.BODY:case u.HTML:case u.BR:{q(e,t);break}case u.TEMPLATE:{H(e,t);break}default:e._err(t,d.endTagWithoutMatchingOpenElement)}}function q(e,t){e._insertFakeElement(c.BODY,u.BODY),e.insertionMode=n.IN_BODY,Ee(e,t)}function Ee(e,t){switch(t.type){case f.CHARACTER:{tt(e,t);break}case f.WHITESPACE_CHARACTER:{et(e,t);break}case f.COMMENT:{Ce(e,t);break}case f.START_TAG:{C(e,t);break}case f.END_TAG:{Te(e,t);break}case f.EOF:{rt(e,t);break}default:}}function et(e,t){e._reconstructActiveFormattingElements(),e._insertCharacters(t)}function tt(e,t){e._reconstructActiveFormattingElements(),e._insertCharacters(t),e.framesetOk=!1}function Lu(e,t){e.openElements.tmplCount===0&&e.treeAdapter.adoptAttributes(e.openElements.items[0],t.attrs)}function Ru(e,t){let a=e.openElements.tryPeekProperlyNestedBodyElement();a&&e.openElements.tmplCount===0&&(e.framesetOk=!1,e.treeAdapter.adoptAttributes(a,t.attrs))}function Du(e,t){let a=e.openElements.tryPeekProperlyNestedBodyElement();e.framesetOk&&a&&(e.treeAdapter.detachNode(a),e.openElements.popAllUpToHtmlElement(),e._insertElement(t,E.HTML),e.insertionMode=n.IN_FRAMESET)}function gu(e,t){e.openElements.hasInButtonScope(u.P)&&e._closePElement(),e._insertElement(t,E.HTML)}function Pu(e,t){e.openElements.hasInButtonScope(u.P)&&e._closePElement(),e.openElements.currentTagId!==void 0&&U.has(e.openElements.currentTagId)&&e.openElements.pop(),e._insertElement(t,E.HTML)}function Mu(e,t){e.openElements.hasInButtonScope(u.P)&&e._closePElement(),e._insertElement(t,E.HTML),e.skipNextNewLine=!0,e.framesetOk=!1}function xu(e,t){let a=e.openElements.tmplCount>0;(!e.formElement||a)&&(e.openElements.hasInButtonScope(u.P)&&e._closePElement(),e._insertElement(t,E.HTML),a||(e.formElement=e.openElements.current))}function Bu(e,t){e.framesetOk=!1;let a=t.tagID;for(let r=e.openElements.stackTop;r>=0;r--){let o=e.openElements.tagIDs[r];if(a===u.LI&&o===u.LI||(a===u.DD||a===u.DT)&&(o===u.DD||o===u.DT)){e.openElements.generateImpliedEndTagsWithExclusion(o),e.openElements.popUntilTagNamePopped(o);break}if(o!==u.ADDRESS&&o!==u.DIV&&o!==u.P&&e._isSpecialElement(e.openElements.items[r],o))break}e.openElements.hasInButtonScope(u.P)&&e._closePElement(),e._insertElement(t,E.HTML)}function Hu(e,t){e.openElements.hasInButtonScope(u.P)&&e._closePElement(),e._insertElement(t,E.HTML),e.tokenizer.state=I.PLAINTEXT}function ku(e,t){e.openElements.hasInScope(u.BUTTON)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(u.BUTTON)),e._reconstructActiveFormattingElements(),e._insertElement(t,E.HTML),e.framesetOk=!1}function Uu(e,t){let a=e.activeFormattingElements.getElementEntryInScopeWithTagName(c.A);a&&(Se(e,t),e.openElements.remove(a.element),e.activeFormattingElements.removeEntry(a)),e._reconstructActiveFormattingElements(),e._insertElement(t,E.HTML),e.activeFormattingElements.pushElement(e.openElements.current,t)}function Fu(e,t){e._reconstructActiveFormattingElements(),e._insertElement(t,E.HTML),e.activeFormattingElements.pushElement(e.openElements.current,t)}function yu(e,t){e._reconstructActiveFormattingElements(),e.openElements.hasInScope(u.NOBR)&&(Se(e,t),e._reconstructActiveFormattingElements()),e._insertElement(t,E.HTML),e.activeFormattingElements.pushElement(e.openElements.current,t)}function wu(e,t){e._reconstructActiveFormattingElements(),e._insertElement(t,E.HTML),e.activeFormattingElements.insertMarker(),e.framesetOk=!1}function Yu(e,t){e.treeAdapter.getDocumentMode(e.document)!==S.QUIRKS&&e.openElements.hasInButtonScope(u.P)&&e._closePElement(),e._insertElement(t,E.HTML),e.framesetOk=!1,e.insertionMode=n.IN_TABLE}function ut(e,t){e._reconstructActiveFormattingElements(),e._appendElement(t,E.HTML),e.framesetOk=!1,t.ackSelfClosing=!0}function at(e){let t=ee(e,P.TYPE);return t!=null&&t.toLowerCase()===su}function vu(e,t){e._reconstructActiveFormattingElements(),e._appendElement(t,E.HTML),at(t)||(e.framesetOk=!1),t.ackSelfClosing=!0}function Qu(e,t){e._appendElement(t,E.HTML),t.ackSelfClosing=!0}function Gu(e,t){e.openElements.hasInButtonScope(u.P)&&e._closePElement(),e._appendElement(t,E.HTML),e.framesetOk=!1,t.ackSelfClosing=!0}function Wu(e,t){t.tagName=c.IMG,t.tagID=u.IMG,ut(e,t)}function qu(e,t){e._insertElement(t,E.HTML),e.skipNextNewLine=!0,e.tokenizer.state=I.RCDATA,e.originalInsertionMode=e.insertionMode,e.framesetOk=!1,e.insertionMode=n.TEXT}function Xu(e,t){e.openElements.hasInButtonScope(u.P)&&e._closePElement(),e._reconstructActiveFormattingElements(),e.framesetOk=!1,e._switchToTextParsing(t,I.RAWTEXT)}function Ku(e,t){e.framesetOk=!1,e._switchToTextParsing(t,I.RAWTEXT)}function Je(e,t){e._switchToTextParsing(t,I.RAWTEXT)}function Vu(e,t){e._reconstructActiveFormattingElements(),e._insertElement(t,E.HTML),e.framesetOk=!1,e.insertionMode=e.insertionMode===n.IN_TABLE||e.insertionMode===n.IN_CAPTION||e.insertionMode===n.IN_TABLE_BODY||e.insertionMode===n.IN_ROW||e.insertionMode===n.IN_CELL?n.IN_SELECT_IN_TABLE:n.IN_SELECT}function zu(e,t){e.openElements.currentTagId===u.OPTION&&e.openElements.pop(),e._reconstructActiveFormattingElements(),e._insertElement(t,E.HTML)}function ju(e,t){e.openElements.hasInScope(u.RUBY)&&e.openElements.generateImpliedEndTags(),e._insertElement(t,E.HTML)}function Ju(e,t){e.openElements.hasInScope(u.RUBY)&&e.openElements.generateImpliedEndTagsWithExclusion(u.RTC),e._insertElement(t,E.HTML)}function $u(e,t){e._reconstructActiveFormattingElements(),Ae(t),ne(t),t.selfClosing?e._appendElement(t,E.MATHML):e._insertElement(t,E.MATHML),t.ackSelfClosing=!0}function Zu(e,t){e._reconstructActiveFormattingElements(),Ne(t),ne(t),t.selfClosing?e._appendElement(t,E.SVG):e._insertElement(t,E.SVG),t.ackSelfClosing=!0}function $e(e,t){e._reconstructActiveFormattingElements(),e._insertElement(t,E.HTML)}function C(e,t){switch(t.tagID){case u.I:case u.S:case u.B:case u.U:case u.EM:case u.TT:case u.BIG:case u.CODE:case u.FONT:case u.SMALL:case u.STRIKE:case u.STRONG:{Fu(e,t);break}case u.A:{Uu(e,t);break}case u.H1:case u.H2:case u.H3:case u.H4:case u.H5:case u.H6:{Pu(e,t);break}case u.P:case u.DL:case u.OL:case u.UL:case u.DIV:case u.DIR:case u.NAV:case u.MAIN:case u.MENU:case u.ASIDE:case u.CENTER:case u.FIGURE:case u.FOOTER:case u.HEADER:case u.HGROUP:case u.DIALOG:case u.DETAILS:case u.ADDRESS:case u.ARTICLE:case u.SEARCH:case u.SECTION:case u.SUMMARY:case u.FIELDSET:case u.BLOCKQUOTE:case u.FIGCAPTION:{gu(e,t);break}case u.LI:case u.DD:case u.DT:{Bu(e,t);break}case u.BR:case u.IMG:case u.WBR:case u.AREA:case u.EMBED:case u.KEYGEN:{ut(e,t);break}case u.HR:{Gu(e,t);break}case u.RB:case u.RTC:{ju(e,t);break}case u.RT:case u.RP:{Ju(e,t);break}case u.PRE:case u.LISTING:{Mu(e,t);break}case u.XMP:{Xu(e,t);break}case u.SVG:{Zu(e,t);break}case u.HTML:{Lu(e,t);break}case u.BASE:case u.LINK:case u.META:case u.STYLE:case u.TITLE:case u.SCRIPT:case u.BGSOUND:case u.BASEFONT:case u.TEMPLATE:{R(e,t);break}case u.BODY:{Ru(e,t);break}case u.FORM:{xu(e,t);break}case u.NOBR:{yu(e,t);break}case u.MATH:{$u(e,t);break}case u.TABLE:{Yu(e,t);break}case u.INPUT:{vu(e,t);break}case u.PARAM:case u.TRACK:case u.SOURCE:{Qu(e,t);break}case u.IMAGE:{Wu(e,t);break}case u.BUTTON:{ku(e,t);break}case u.APPLET:case u.OBJECT:case u.MARQUEE:{wu(e,t);break}case u.IFRAME:{Ku(e,t);break}case u.SELECT:{Vu(e,t);break}case u.OPTION:case u.OPTGROUP:{zu(e,t);break}case u.NOEMBED:case u.NOFRAMES:{Je(e,t);break}case u.FRAMESET:{Du(e,t);break}case u.TEXTAREA:{qu(e,t);break}case u.NOSCRIPT:{e.options.scriptingEnabled?Je(e,t):$e(e,t);break}case u.PLAINTEXT:{Hu(e,t);break}case u.COL:case u.TH:case u.TD:case u.TR:case u.HEAD:case u.FRAME:case u.TBODY:case u.TFOOT:case u.THEAD:case u.CAPTION:case u.COLGROUP:break;default:$e(e,t)}}function ea(e,t){if(e.openElements.hasInScope(u.BODY)&&(e.insertionMode=n.AFTER_BODY,e.options.sourceCodeLocationInfo)){let a=e.openElements.tryPeekProperlyNestedBodyElement();a&&e._setEndLocation(a,t)}}function ta(e,t){e.openElements.hasInScope(u.BODY)&&(e.insertionMode=n.AFTER_BODY,ht(e,t))}function ua(e,t){let a=t.tagID;e.openElements.hasInScope(a)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(a))}function aa(e){let t=e.openElements.tmplCount>0,{formElement:a}=e;t||(e.formElement=null),(a||t)&&e.openElements.hasInScope(u.FORM)&&(e.openElements.generateImpliedEndTags(),t?e.openElements.popUntilTagNamePopped(u.FORM):a&&e.openElements.remove(a))}function sa(e){e.openElements.hasInButtonScope(u.P)||e._insertFakeElement(c.P,u.P),e._closePElement()}function ra(e){e.openElements.hasInListItemScope(u.LI)&&(e.openElements.generateImpliedEndTagsWithExclusion(u.LI),e.openElements.popUntilTagNamePopped(u.LI))}function ia(e,t){let a=t.tagID;e.openElements.hasInScope(a)&&(e.openElements.generateImpliedEndTagsWithExclusion(a),e.openElements.popUntilTagNamePopped(a))}function na(e){e.openElements.hasNumberedHeaderInScope()&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilNumberedHeaderPopped())}function ca(e,t){let a=t.tagID;e.openElements.hasInScope(a)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(a),e.activeFormattingElements.clearToLastMarker())}function oa(e){e._reconstructActiveFormattingElements(),e._insertFakeElement(c.BR,u.BR),e.openElements.pop(),e.framesetOk=!1}function st(e,t){let a=t.tagName,r=t.tagID;for(let o=e.openElements.stackTop;o>0;o--){let h=e.openElements.items[o],l=e.openElements.tagIDs[o];if(r===l&&(r!==u.UNKNOWN||e.treeAdapter.getTagName(h)===a)){e.openElements.generateImpliedEndTagsWithExclusion(r),e.openElements.stackTop>=o&&e.openElements.shortenToLength(o);break}if(e._isSpecialElement(h,l))break}}function Te(e,t){switch(t.tagID){case u.A:case u.B:case u.I:case u.S:case u.U:case u.EM:case u.TT:case u.BIG:case u.CODE:case u.FONT:case u.NOBR:case u.SMALL:case u.STRIKE:case u.STRONG:{Se(e,t);break}case u.P:{sa(e);break}case u.DL:case u.UL:case u.OL:case u.DIR:case u.DIV:case u.NAV:case u.PRE:case u.MAIN:case u.MENU:case u.ASIDE:case u.BUTTON:case u.CENTER:case u.FIGURE:case u.FOOTER:case u.HEADER:case u.HGROUP:case u.DIALOG:case u.ADDRESS:case u.ARTICLE:case u.DETAILS:case u.SEARCH:case u.SECTION:case u.SUMMARY:case u.LISTING:case u.FIELDSET:case u.BLOCKQUOTE:case u.FIGCAPTION:{ua(e,t);break}case u.LI:{ra(e);break}case u.DD:case u.DT:{ia(e,t);break}case u.H1:case u.H2:case u.H3:case u.H4:case u.H5:case u.H6:{na(e);break}case u.BR:{oa(e);break}case u.BODY:{ea(e,t);break}case u.HTML:{ta(e,t);break}case u.FORM:{aa(e);break}case u.APPLET:case u.OBJECT:case u.MARQUEE:{ca(e,t);break}case u.TEMPLATE:{H(e,t);break}default:st(e,t)}}function rt(e,t){e.tmplInsertionModeStack.length>0?Tt(e,t):pe(e,t)}function da(e,t){var a;t.tagID===u.SCRIPT&&((a=e.scriptHandler)===null||a===void 0||a.call(e,e.openElements.current)),e.openElements.pop(),e.insertionMode=e.originalInsertionMode}function Ea(e,t){e._err(t,d.eofInElementThatCanContainOnlyText),e.openElements.pop(),e.insertionMode=e.originalInsertionMode,e.onEof(t)}function Ie(e,t){if(e.openElements.currentTagId!==void 0&&Ze.has(e.openElements.currentTagId))switch(e.pendingCharacterTokens.length=0,e.hasNonWhitespacePendingCharacterToken=!1,e.originalInsertionMode=e.insertionMode,e.insertionMode=n.IN_TABLE_TEXT,t.type){case f.CHARACTER:{nt(e,t);break}case f.WHITESPACE_CHARACTER:{it(e,t);break}}else V(e,t)}function Ta(e,t){e.openElements.clearBackToTableContext(),e.activeFormattingElements.insertMarker(),e._insertElement(t,E.HTML),e.insertionMode=n.IN_CAPTION}function ha(e,t){e.openElements.clearBackToTableContext(),e._insertElement(t,E.HTML),e.insertionMode=n.IN_COLUMN_GROUP}function la(e,t){e.openElements.clearBackToTableContext(),e._insertFakeElement(c.COLGROUP,u.COLGROUP),e.insertionMode=n.IN_COLUMN_GROUP,Le(e,t)}function fa(e,t){e.openElements.clearBackToTableContext(),e._insertElement(t,E.HTML),e.insertionMode=n.IN_TABLE_BODY}function ma(e,t){e.openElements.clearBackToTableContext(),e._insertFakeElement(c.TBODY,u.TBODY),e.insertionMode=n.IN_TABLE_BODY,he(e,t)}function _a(e,t){e.openElements.hasInTableScope(u.TABLE)&&(e.openElements.popUntilTagNamePopped(u.TABLE),e._resetInsertionMode(),e._processStartTag(t))}function ba(e,t){at(t)?e._appendElement(t,E.HTML):V(e,t),t.ackSelfClosing=!0}function Aa(e,t){!e.formElement&&e.openElements.tmplCount===0&&(e._insertElement(t,E.HTML),e.formElement=e.openElements.current,e.openElements.pop())}function k(e,t){switch(t.tagID){case u.TD:case u.TH:case u.TR:{ma(e,t);break}case u.STYLE:case u.SCRIPT:case u.TEMPLATE:{R(e,t);break}case u.COL:{la(e,t);break}case u.FORM:{Aa(e,t);break}case u.TABLE:{_a(e,t);break}case u.TBODY:case u.TFOOT:case u.THEAD:{fa(e,t);break}case u.INPUT:{ba(e,t);break}case u.CAPTION:{Ta(e,t);break}case u.COLGROUP:{ha(e,t);break}default:V(e,t)}}function K(e,t){switch(t.tagID){case u.TABLE:{e.openElements.hasInTableScope(u.TABLE)&&(e.openElements.popUntilTagNamePopped(u.TABLE),e._resetInsertionMode());break}case u.TEMPLATE:{H(e,t);break}case u.BODY:case u.CAPTION:case u.COL:case u.COLGROUP:case u.HTML:case u.TBODY:case u.TD:case u.TFOOT:case u.TH:case u.THEAD:case u.TR:break;default:V(e,t)}}function V(e,t){let a=e.fosterParentingEnabled;e.fosterParentingEnabled=!0,Ee(e,t),e.fosterParentingEnabled=a}function it(e,t){e.pendingCharacterTokens.push(t)}function nt(e,t){e.pendingCharacterTokens.push(t),e.hasNonWhitespacePendingCharacterToken=!0}function Y(e,t){let a=0;if(e.hasNonWhitespacePendingCharacterToken)for(;a<e.pendingCharacterTokens.length;a++)V(e,e.pendingCharacterTokens[a]);else for(;a<e.pendingCharacterTokens.length;a++)e._insertCharacters(e.pendingCharacterTokens[a]);e.insertionMode=e.originalInsertionMode,e._processToken(t)}var ct=new Set([u.CAPTION,u.COL,u.COLGROUP,u.TBODY,u.TD,u.TFOOT,u.TH,u.THEAD,u.TR]);function Na(e,t){let a=t.tagID;ct.has(a)?e.openElements.hasInTableScope(u.CAPTION)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(u.CAPTION),e.activeFormattingElements.clearToLastMarker(),e.insertionMode=n.IN_TABLE,k(e,t)):C(e,t)}function Ia(e,t){let a=t.tagID;switch(a){case u.CAPTION:case u.TABLE:{e.openElements.hasInTableScope(u.CAPTION)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(u.CAPTION),e.activeFormattingElements.clearToLastMarker(),e.insertionMode=n.IN_TABLE,a===u.TABLE&&K(e,t));break}case u.BODY:case u.COL:case u.COLGROUP:case u.HTML:case u.TBODY:case u.TD:case u.TFOOT:case u.TH:case u.THEAD:case u.TR:break;default:Te(e,t)}}function Le(e,t){switch(t.tagID){case u.HTML:{C(e,t);break}case u.COL:{e._appendElement(t,E.HTML),t.ackSelfClosing=!0;break}case u.TEMPLATE:{R(e,t);break}default:oe(e,t)}}function Ca(e,t){switch(t.tagID){case u.COLGROUP:{e.openElements.currentTagId===u.COLGROUP&&(e.openElements.pop(),e.insertionMode=n.IN_TABLE);break}case u.TEMPLATE:{H(e,t);break}case u.COL:break;default:oe(e,t)}}function oe(e,t){e.openElements.currentTagId===u.COLGROUP&&(e.openElements.pop(),e.insertionMode=n.IN_TABLE,e._processToken(t))}function he(e,t){switch(t.tagID){case u.TR:{e.openElements.clearBackToTableBodyContext(),e._insertElement(t,E.HTML),e.insertionMode=n.IN_ROW;break}case u.TH:case u.TD:{e.openElements.clearBackToTableBodyContext(),e._insertFakeElement(c.TR,u.TR),e.insertionMode=n.IN_ROW,le(e,t);break}case u.CAPTION:case u.COL:case u.COLGROUP:case u.TBODY:case u.TFOOT:case u.THEAD:{e.openElements.hasTableBodyContextInTableScope()&&(e.openElements.clearBackToTableBodyContext(),e.openElements.pop(),e.insertionMode=n.IN_TABLE,k(e,t));break}default:k(e,t)}}function Oe(e,t){let a=t.tagID;switch(t.tagID){case u.TBODY:case u.TFOOT:case u.THEAD:{e.openElements.hasInTableScope(a)&&(e.openElements.clearBackToTableBodyContext(),e.openElements.pop(),e.insertionMode=n.IN_TABLE);break}case u.TABLE:{e.openElements.hasTableBodyContextInTableScope()&&(e.openElements.clearBackToTableBodyContext(),e.openElements.pop(),e.insertionMode=n.IN_TABLE,K(e,t));break}case u.BODY:case u.CAPTION:case u.COL:case u.COLGROUP:case u.HTML:case u.TD:case u.TH:case u.TR:break;default:K(e,t)}}function le(e,t){switch(t.tagID){case u.TH:case u.TD:{e.openElements.clearBackToTableRowContext(),e._insertElement(t,E.HTML),e.insertionMode=n.IN_CELL,e.activeFormattingElements.insertMarker();break}case u.CAPTION:case u.COL:case u.COLGROUP:case u.TBODY:case u.TFOOT:case u.THEAD:case u.TR:{e.openElements.hasInTableScope(u.TR)&&(e.openElements.clearBackToTableRowContext(),e.openElements.pop(),e.insertionMode=n.IN_TABLE_BODY,he(e,t));break}default:k(e,t)}}function ot(e,t){switch(t.tagID){case u.TR:{e.openElements.hasInTableScope(u.TR)&&(e.openElements.clearBackToTableRowContext(),e.openElements.pop(),e.insertionMode=n.IN_TABLE_BODY);break}case u.TABLE:{e.openElements.hasInTableScope(u.TR)&&(e.openElements.clearBackToTableRowContext(),e.openElements.pop(),e.insertionMode=n.IN_TABLE_BODY,Oe(e,t));break}case u.TBODY:case u.TFOOT:case u.THEAD:{(e.openElements.hasInTableScope(t.tagID)||e.openElements.hasInTableScope(u.TR))&&(e.openElements.clearBackToTableRowContext(),e.openElements.pop(),e.insertionMode=n.IN_TABLE_BODY,Oe(e,t));break}case u.BODY:case u.CAPTION:case u.COL:case u.COLGROUP:case u.HTML:case u.TD:case u.TH:break;default:K(e,t)}}function Oa(e,t){let a=t.tagID;ct.has(a)?(e.openElements.hasInTableScope(u.TD)||e.openElements.hasInTableScope(u.TH))&&(e._closeTableCell(),le(e,t)):C(e,t)}function Sa(e,t){let a=t.tagID;switch(a){case u.TD:case u.TH:{e.openElements.hasInTableScope(a)&&(e.openElements.generateImpliedEndTags(),e.openElements.popUntilTagNamePopped(a),e.activeFormattingElements.clearToLastMarker(),e.insertionMode=n.IN_ROW);break}case u.TABLE:case u.TBODY:case u.TFOOT:case u.THEAD:case u.TR:{e.openElements.hasInTableScope(a)&&(e._closeTableCell(),ot(e,t));break}case u.BODY:case u.CAPTION:case u.COL:case u.COLGROUP:case u.HTML:break;default:Te(e,t)}}function dt(e,t){switch(t.tagID){case u.HTML:{C(e,t);break}case u.OPTION:{e.openElements.currentTagId===u.OPTION&&e.openElements.pop(),e._insertElement(t,E.HTML);break}case u.OPTGROUP:{e.openElements.currentTagId===u.OPTION&&e.openElements.pop(),e.openElements.currentTagId===u.OPTGROUP&&e.openElements.pop(),e._insertElement(t,E.HTML);break}case u.HR:{e.openElements.currentTagId===u.OPTION&&e.openElements.pop(),e.openElements.currentTagId===u.OPTGROUP&&e.openElements.pop(),e._appendElement(t,E.HTML),t.ackSelfClosing=!0;break}case u.INPUT:case u.KEYGEN:case u.TEXTAREA:case u.SELECT:{e.openElements.hasInSelectScope(u.SELECT)&&(e.openElements.popUntilTagNamePopped(u.SELECT),e._resetInsertionMode(),t.tagID!==u.SELECT&&e._processStartTag(t));break}case u.SCRIPT:case u.TEMPLATE:{R(e,t);break}default:}}function Et(e,t){switch(t.tagID){case u.OPTGROUP:{e.openElements.stackTop>0&&e.openElements.currentTagId===u.OPTION&&e.openElements.tagIDs[e.openElements.stackTop-1]===u.OPTGROUP&&e.openElements.pop(),e.openElements.currentTagId===u.OPTGROUP&&e.openElements.pop();break}case u.OPTION:{e.openElements.currentTagId===u.OPTION&&e.openElements.pop();break}case u.SELECT:{e.openElements.hasInSelectScope(u.SELECT)&&(e.openElements.popUntilTagNamePopped(u.SELECT),e._resetInsertionMode());break}case u.TEMPLATE:{H(e,t);break}default:}}function pa(e,t){let a=t.tagID;a===u.CAPTION||a===u.TABLE||a===u.TBODY||a===u.TFOOT||a===u.THEAD||a===u.TR||a===u.TD||a===u.TH?(e.openElements.popUntilTagNamePopped(u.SELECT),e._resetInsertionMode(),e._processStartTag(t)):dt(e,t)}function La(e,t){let a=t.tagID;a===u.CAPTION||a===u.TABLE||a===u.TBODY||a===u.TFOOT||a===u.THEAD||a===u.TR||a===u.TD||a===u.TH?e.openElements.hasInTableScope(a)&&(e.openElements.popUntilTagNamePopped(u.SELECT),e._resetInsertionMode(),e.onEndTag(t)):Et(e,t)}function Ra(e,t){switch(t.tagID){case u.BASE:case u.BASEFONT:case u.BGSOUND:case u.LINK:case u.META:case u.NOFRAMES:case u.SCRIPT:case u.STYLE:case u.TEMPLATE:case u.TITLE:{R(e,t);break}case u.CAPTION:case u.COLGROUP:case u.TBODY:case u.TFOOT:case u.THEAD:{e.tmplInsertionModeStack[0]=n.IN_TABLE,e.insertionMode=n.IN_TABLE,k(e,t);break}case u.COL:{e.tmplInsertionModeStack[0]=n.IN_COLUMN_GROUP,e.insertionMode=n.IN_COLUMN_GROUP,Le(e,t);break}case u.TR:{e.tmplInsertionModeStack[0]=n.IN_TABLE_BODY,e.insertionMode=n.IN_TABLE_BODY,he(e,t);break}case u.TD:case u.TH:{e.tmplInsertionModeStack[0]=n.IN_ROW,e.insertionMode=n.IN_ROW,le(e,t);break}default:e.tmplInsertionModeStack[0]=n.IN_BODY,e.insertionMode=n.IN_BODY,C(e,t)}}function Da(e,t){t.tagID===u.TEMPLATE&&H(e,t)}function Tt(e,t){e.openElements.tmplCount>0?(e.openElements.popUntilTagNamePopped(u.TEMPLATE),e.activeFormattingElements.clearToLastMarker(),e.tmplInsertionModeStack.shift(),e._resetInsertionMode(),e.onEof(t)):pe(e,t)}function ga(e,t){t.tagID===u.HTML?C(e,t):de(e,t)}function ht(e,t){var a;if(t.tagID===u.HTML){if(e.fragmentContext||(e.insertionMode=n.AFTER_AFTER_BODY),e.options.sourceCodeLocationInfo&&e.openElements.tagIDs[0]===u.HTML){e._setEndLocation(e.openElements.items[0],t);let r=e.openElements.items[1];r&&!(!((a=e.treeAdapter.getNodeSourceCodeLocation(r))===null||a===void 0)&&a.endTag)&&e._setEndLocation(r,t)}}else de(e,t)}function de(e,t){e.insertionMode=n.IN_BODY,Ee(e,t)}function Pa(e,t){switch(t.tagID){case u.HTML:{C(e,t);break}case u.FRAMESET:{e._insertElement(t,E.HTML);break}case u.FRAME:{e._appendElement(t,E.HTML),t.ackSelfClosing=!0;break}case u.NOFRAMES:{R(e,t);break}default:}}function Ma(e,t){t.tagID===u.FRAMESET&&!e.openElements.isRootHtmlElementCurrent()&&(e.openElements.pop(),!e.fragmentContext&&e.openElements.currentTagId!==u.FRAMESET&&(e.insertionMode=n.AFTER_FRAMESET))}function xa(e,t){switch(t.tagID){case u.HTML:{C(e,t);break}case u.NOFRAMES:{R(e,t);break}default:}}function Ba(e,t){t.tagID===u.HTML&&(e.insertionMode=n.AFTER_AFTER_FRAMESET)}function Ha(e,t){t.tagID===u.HTML?C(e,t):ce(e,t)}function ce(e,t){e.insertionMode=n.IN_BODY,Ee(e,t)}function ka(e,t){switch(t.tagID){case u.HTML:{C(e,t);break}case u.NOFRAMES:{R(e,t);break}default:}}function Ua(e,t){t.chars=m,e._insertCharacters(t)}function Fa(e,t){e._insertCharacters(t),e.framesetOk=!1}function lt(e){for(;e.treeAdapter.getNamespaceURI(e.openElements.current)!==E.HTML&&e.openElements.currentTagId!==void 0&&!e._isIntegrationPoint(e.openElements.currentTagId,e.openElements.current);)e.openElements.pop()}function ya(e,t){if(Xe(t))lt(e),e._startTagOutsideForeignContent(t);else{let a=e._getAdjustedCurrentElement(),r=e.treeAdapter.getNamespaceURI(a);r===E.MATHML?Ae(t):r===E.SVG&&(Ke(t),Ne(t)),ne(t),t.selfClosing?e._appendElement(t,r):e._insertElement(t,r),t.ackSelfClosing=!0}}function wa(e,t){if(t.tagID===u.P||t.tagID===u.BR){lt(e),e._endTagOutsideForeignContent(t);return}for(let a=e.openElements.stackTop;a>0;a--){let r=e.openElements.items[a];if(e.treeAdapter.getNamespaceURI(r)===E.HTML){e._endTagOutsideForeignContent(t);break}let o=e.treeAdapter.getTagName(r);if(o.toLowerCase()===t.tagName){t.tagName=o,e.openElements.shortenToLength(a);break}}}var Ls=String.prototype.codePointAt==null?(e,t)=>(e.charCodeAt(t)&64512)===55296?(e.charCodeAt(t)-55296)*1024+e.charCodeAt(t+1)-56320+65536:e.charCodeAt(t):(e,t)=>e.codePointAt(t);var Hs=new Set([c.AREA,c.BASE,c.BASEFONT,c.BGSOUND,c.BR,c.COL,c.EMBED,c.FRAME,c.HR,c.IMG,c.INPUT,c.KEYGEN,c.LINK,c.META,c.PARAM,c.SOURCE,c.TRACK,c.WBR]);function ft(e,t,a){typeof e=="string"&&(a=t,t=e,e=null);let r=X.getFragmentParser(e,a);return r.tokenizer.write(t,!0),r.getFragment()}return It(Ya);})();

const { parseFragment } = mwHtmlParser

const recordTags = new Set('div p br h1 h2 h3 h4 h5 h6 blockquote ol ul li span b strong i em u s strike mark font sub sup pre code'.split(' '))
const discardTags = new Set('script style iframe object embed template noscript textarea title xmp noembed'.split(' '))
const recordColor = /^(?:#[0-9a-f]{3,4}|#[0-9a-f]{6}|#[0-9a-f]{8}|[a-z]+|rgba?\([\d.,% ]+\))$/i
const recordStyles = new Map([
  ['color', recordColor], ['background-color', recordColor],
  ['font-weight', /^(normal|bold|[1-9]00)$/],
  ['font-style', /^(italic|normal)$/],
  ['text-decoration-line', /^(underline|line-through)$/],
])

function recordAttributes(node) {
  const attrs = []
  for (const { name, value } of node.attrs) {
    if (name === 'title' || (name === 'start' && node.tagName === 'ol' && /^-?\d+$/.test(value))
        || (name === 'color' && node.tagName === 'font' && recordColor.test(value))) {
      attrs.push(name + '="' + value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;') + '"')
    } else if (name === 'style') {
      const styles = []
      for (const declaration of value.split(';')) {
        const [key, val, extra] = declaration.toLowerCase().split(':').map(s => s.trim())
        if (val && extra === undefined && recordStyles.get(key)?.test(val)) styles.push(key + ': ' + val + ';')
      }
      if (styles.length) attrs.push('style="' + styles.join(' ') + '"')
    }
  }
  return attrs.length ? ' ' + attrs.join(' ') : ''
}

// Rebuild only editor formatting. Never serialize source markup, URLs or foreign namespaces.
function sanitizeRecordHtml(html) {
  const root = parseFragment(String(html ?? ''))
  const out = []
  const stack = root.childNodes.slice().reverse()
  while (stack.length) {
    const node = stack.pop()
    if (typeof node === 'string') { out.push(node); continue }
    if (node.nodeName === '#text') {
      out.push(node.value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('\u00a0', '&nbsp;'))
      continue
    }
    const tag = node.tagName
    if (node.namespaceURI !== 'http://www.w3.org/1999/xhtml' || discardTags.has(tag)) continue
    if (recordTags.has(tag)) {
      out.push('<' + tag + recordAttributes(node) + '>')
      if (tag !== 'br') stack.push('</' + tag + '>')
    }
    for (let i = node.childNodes.length - 1; i >= 0; i--) stack.push(node.childNodes[i])
  }
  return out.join('')
}

// Shared by the host and the generated browser bundle. No HTML in the data model.
function chineseNumber(i) {
  const digits = '零一二三四五六七八九'
  if (i < 10) return digits[i]
  if (i >= 100) return String(i)
  return (i >= 20 ? digits[Math.floor(i / 10)] : '') + '十' + (i % 10 ? digits[i % 10] : '')
}

function resolutionBody(data) {
  if (typeof data?.会议决议正文 === 'string') return data.会议决议正文
  const lines = [data?.决议概述 || '']
  let n = 0
  for (const group of Array.isArray(data?.会议决议) ? data.会议决议 : []) {
    if (String(group?.议题 ?? '').trim()) lines.push('# ' + chineseNumber(++n) + '、' + group.议题)
    let j = 0
    for (const item of Array.isArray(group?.条目) ? group.条目 : []) {
      if (String(item ?? '').trim()) lines.push(++j + '. ' + item)
    }
  }
  return lines.filter(Boolean).join('\n')
}

function resolutionBlocks(body) {
  return body.split(/\r\n?|\n/).map(line => {
    const heading = line.match(/^(#{1,3})[ \t]+/)
    const level = heading?.[1].length || 0
    const text = line.slice(heading?.[0].length || 0)
    const runs = text.split(/\*\*([^*]+)\*\*/g).map((value, i) => ({ value, bold: i % 2 === 1 })).filter(r => r.value)
    const plain = runs.map(r => r.value).join('')
    const numbered = /^(?:\d+[、．]|\d+\.(?!\d)|[（(]\d+[）)])/.test(plain)
    return { level, runs, plain, numbered }
  })
}

const chineseIndices = new Map(Array.from({length: 99}, (_, i) => [chineseNumber(i + 1), i + 1]))

function resolutionWarnings(body) {
  const warnings = []
  const blocks = resolutionBlocks(body)
  if (!blocks.some(b => !b.level && b.plain.trim())) warnings.push({code:'resolutions_missing', message:'会议决议缺少正文。'})
  const sequence = new Map()
  for (const {plain,level} of blocks) {
    const match = plain.match(/^([（(]?)([一二三四五六七八九十]+|\d+)([）)、．]|\.(?!\d))/)
    if (!match && !level) continue
    const [,open,number] = match || []
    const cn = chineseIndices.has(number)
    const depth = level || (cn ? (open ? 2 : 1) : (open ? 4 : 3))
    for (const key of sequence.keys()) if (key > depth) sequence.delete(key)
    if (!match) { sequence.delete(depth); continue }
    const current = cn ? chineseIndices.get(number) : Number(number)
    const previous = sequence.get(depth)
    if (previous && previous.cn === cn && previous.open === open && current !== previous.current + 1)
      warnings.push({code:'resolution_number', message:'请核对重复或跳号的段落编号「' + match[0] + '」'})
    sequence.set(depth, {current, cn, open})
  }
  return warnings
}


/* ---- 00-base.js ---- */
/* 会议工作台 Client — a no-build React module split into ordered source fragments. */
const React = require('react')
const {
  useState, useEffect, useRef, useMemo, useCallback, useLayoutEffect, Fragment,
} = React
const h = React.createElement
const D = (props, ...children) => h('div', props, ...children)
const Span = (props, ...children) => h('span', props, ...children)
const Btn = (props, ...children) => h('button', props, ...children)
const Inp = props => h('input', props)
const TA = props => h('textarea', props)
const Sel = (props, ...children) => h('select', props, ...children)
const Opt = (props, ...children) => h('option', props, ...children)
const Lbl = (props, ...children) => h('label', props, ...children)
const P = (props, ...children) => h('p', props, ...children)

// DSH can resize a workspace pane without resizing the browser window.
function usePanelWidth(ref) {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    const measure = () => setWidth(el.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return width
}

let runtimeCtx = null
let appNotify = () => {}

const STATUS_META = {
  upcoming: { label: '待召开', tone: 'idle' },
  recording: { label: '记录中', tone: 'blue' },
  'to-organize': { label: '待整理', tone: 'yellow' },
  draft: { label: '纪要草稿', tone: 'orange' },
  completed: { label: '已完成', tone: 'green' },
  archived: { label: '已归档', tone: 'gray' },
}
const STATUS_ORDER = ['upcoming', 'recording', 'to-organize', 'draft', 'completed', 'archived']
const ANN_META = {
  action: { label: '行动事项', short: '行动', tone: 'blue', key: '1' },
  followup: { label: '需跟进事项', short: '跟进', tone: 'orange', key: '2' },
  highlight: { label: '重点内容', short: '重点', tone: 'yellow', key: '3' },
  irrelevant: { label: '不相关', short: '不相关', tone: 'gray', key: '4' },
}
const ACTION_FIELD_LABELS = {
  desc: '事项描述', plan: '行动计划', standard: '检查标准', deadline: '计划时间', owner: '责任人', department: '责任部门',
}
const ACTION_FIELD_KEYS = ['desc', 'plan', 'standard', 'deadline', 'owner', 'department']

function uid(prefix) {
  const core = (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function')
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`
  return `${prefix}-${core}`
}

function nowIso() { return new Date().toISOString() }

function localDateStr(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function localDateTimeStr(date = new Date()) {
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${localDateStr(date)}T${hh}:${mm}`
}

function fmtDateCN(value, withWeek = false) {
  if (!value || !/^\d{4}-\d{2}-\d{2}/.test(value)) return value || '未定'
  const [y, m, d] = value.slice(0, 10).split('-').map(Number)
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const wd = withWeek ? ` ${weekdays[new Date(y, m - 1, d).getDay()]}` : ''
  return `${y}年${m}月${d}日${wd}`
}

function fmtShortDate(value) {
  if (!value) return '—'
  return String(value).slice(5, 10).replace('-', '/')
}

function fmtTimeLabel(meeting) {
  if (meeting?.startTime && meeting?.endTime) return `${meeting.startTime}–${meeting.endTime}`
  return meeting?.startTime || (meeting?.allDay ? '全天' : '时间待定')
}

function fmtDateTime(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 16).replace('T', ' ')
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function plainFromHtml(html) {
  if (!html) return ''
  try {
    const box = document.createElement('div')
    box.innerHTML = sanitizeRecordHtml(html)
    return (box.innerText || box.textContent || '').replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
  } catch { return String(html).replace(/<[^>]+>/g, '') }
}

function clipText(text, n = 48) {
  const value = String(text || '').replace(/\s+/g, ' ').trim()
  return value.length > n ? value.slice(0, n) + '…' : value
}

function meetingDateMs(meeting) {
  if (!meeting?.date) return Number.POSITIVE_INFINITY
  const start = meeting.startTime ? `${meeting.date}T${meeting.startTime}:00` : `${meeting.date}T23:59:00`
  const ms = new Date(start).getTime()
  return Number.isNaN(ms) ? Number.POSITIVE_INFINITY : ms
}

function compareMeetingStart(a, b) {
  return (a.date || '9999-99-99').localeCompare(b.date || '9999-99-99')
    || (a.startTime || '99:99').localeCompare(b.startTime || '99:99')
}

function eventHasText(e, text) { return !text || (e.target && e.target.innerText.includes(text)) }

function isMacLike() {
  return typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '')
}

function posixTimeZoneNow() { return localDateStr() }

function downloadTextFile(name, content, mime) {
  const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error || new Error('文件读取失败'))
    reader.onload = () => resolve(String(reader.result || ''))
    reader.readAsText(file, 'utf-8')
  })
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error || new Error('文件读取失败'))
    reader.onload = () => {
      const result = String(reader.result || '')
      const comma = result.indexOf(',')
      resolve(comma >= 0 ? result.slice(comma + 1) : result)
    }
    reader.readAsDataURL(file)
  })
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error || '操作失败')
}

function escapeSelectorValue(value) {
  return String(value).replace(/["\\]/g, '\\$&')
}

/** Escape text before using it in a relative selector. */
function cssEscape(value) {
  if (globalThis.CSS && typeof globalThis.CSS.escape === 'function') return globalThis.CSS.escape(String(value))
  return String(value).replace(/[^a-zA-Z0-9_-]/g, ch => `\\${ch}`)
}

function cloneMeetingForEdit(meeting) {
  return typeof structuredClone === 'function' ? structuredClone(meeting) : JSON.parse(JSON.stringify(meeting))
}


/* ---- 10-api.js ---- */
async function mwApi(method, params = {}, signal = undefined, onProgress) {
  let response
  try {
    response = await fetch('/meeting-workbench/api', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, params, stream: onProgress ? true : undefined }),
      signal,
    })
  } catch (error) {
    if (error && error.name === 'AbortError') throw error
    const wrapped = new Error('无法连接会议工作台的本地服务。请确认 DSH 正在运行。')
    wrapped.code = 'network_error'
    throw wrapped
  }
  let payload = null
  if (onProgress && response.headers.get('content-type')?.includes('application/x-ndjson')) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let pending = ''
    try {
      while (!payload) {
        const { value, done } = await reader.read()
        if (done) break
        const lines = (pending + decoder.decode(value, { stream: true })).split('\n')
        pending = lines.pop()
        for (const line of lines) {
          if (!line) continue
          const event = JSON.parse(line)
          if (typeof event.ok === 'boolean') { payload = event; break }
          onProgress(event)
        }
      }
    } catch (error) {
      if (signal?.aborted) throw error
    } finally { await reader.cancel().catch(() => {}) }
    if (!payload) throw new Error('AI 生成连接中断，原稿未修改。请重试。')
  } else {
    try { payload = await response.json() } catch {}
  }
  if (!response.ok || !payload || payload.ok !== true) {
    const info = payload && payload.error ? payload.error : {}
    const error = new Error(info.message || `会议工作台请求失败（HTTP ${response.status}）`)
    error.code = info.code || 'request_failed'
    error.details = info.details
    error.status = response.status
    throw error
  }
  return payload.data
}

const MW_BASE_STYLE = `
.mw-root, .mw-root * { box-sizing: border-box; }
.mw-root {
  container: workbench / inline-size;
  --mw-accent: var(--dsw-alias-brand-primary, #385ed6);
  --mw-tint: color-mix(in srgb, var(--mw-accent) 10%, var(--dsw-alias-bg-layer-1));
  height: 100%; min-height: 0; display: flex; flex-direction: column;
  color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base);
  font-size: 13px; line-height: 1.55; overflow: hidden;
}
.mw-root :where(button, input, textarea, select) { font: inherit; color: inherit; }
.mw-root button { cursor: pointer; }
.mw-root button:disabled { cursor: not-allowed; opacity: .55; }
.mw-root a { color: var(--dsw-alias-brand-primary); }
.mw-scroll { overflow: auto; min-height: 0; min-width: 0; }
.mw-topbar {
  flex: 0 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
  padding: 12px 24px; border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.mw-brand { display: flex; align-items: center; gap: 8px; font-weight: 650; font-size: 15px; letter-spacing: .02em; margin-right: 6px; white-space: nowrap; }
.mw-brand-mark { width: 31px; height: 31px; display: grid; place-items: center; border-radius: 7px; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-nav { display: flex; flex-wrap: wrap; gap: 2px; align-items: center; }
.mw-navbtn { display:inline-flex;align-items:center;gap:3px;
  border: 0; background: transparent; border-radius: 6px; padding: 7px 10px; white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
}
.mw-navbtn svg { display:block; }
.mw-root .mw-item-head { flex-wrap:wrap; }
.mw-root .mw-field, .mw-root .mw-item-card { min-width:0; }
.mw-root .mw-quote { overflow-wrap:anywhere; }
.mw-root button:focus-visible { outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px; }
.mw-navbtn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.mw-navbtn.mw-active { color: var(--mw-accent); background: var(--mw-tint); font-weight: 600; }
.mw-topspacer { flex: 1 1 auto; min-width: 0; }
.mw-row { display: flex; align-items: center; gap: 8px; }
.mw-row-wrap { flex-wrap: wrap; }
.mw-gap4 { gap: 4px; } .mw-gap12 { gap: 12px; } .mw-gap16 { gap: 16px; }
.mw-grow { flex: 1 1 auto; min-width: 0; }
.mw-muted { color: var(--dsw-alias-label-secondary); }
.mw-faint { color: var(--dsw-alias-state-idle-primary); }
.mw-small { font-size: 12px; } .mw-xs { font-size: 11px; }
.mw-bold { font-weight: 600; }
.mw-ellipsis { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-wrap { white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 28px;
  padding: 4px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); white-space: nowrap;
  font-size: 12px; line-height: 1.25;
}
.mw-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.mw-btn-primary { border-color: var(--dsw-alias-button-primary-fill); background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-btn-primary:hover:not(:disabled) { filter: brightness(1.06); background: var(--dsw-alias-button-primary-hover); }
.mw-btn-ghost { border-color: transparent; background: transparent; }
.mw-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.mw-btn-danger { color: var(--dsw-alias-state-error-primary); }
.mw-btn-sm { min-height: 26px; padding: 3px 8px; font-size: 12px; }
.mw-btn-lg { min-height: 34px; padding: 6px 14px; font-size: 13px; }
.mw-iconbtn { border: 0; background: transparent; width: 26px; height: 26px; padding: 0; border-radius: 6px; display: inline-grid; place-items: center; color: var(--dsw-alias-label-secondary); }
.mw-iconbtn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.mw-input, .mw-textarea, .mw-select {
  width: 100%; border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; padding: 5px 8px;
  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); outline: none;
}
.mw-input:focus, .mw-textarea:focus, .mw-select:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); }
.mw-input { min-height: 30px; }
.mw-textarea { resize: vertical; line-height: 1.65; }
.mw-select { min-height: 30px; }
.mw-label { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-label > .mw-input, .mw-label > .mw-textarea, .mw-label > .mw-select { color: var(--dsw-alias-label-primary); font-size: 13px; }
.mw-field { display: flex; flex-direction: column; gap: 4px; }
.mw-field-title { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-page { flex: 1 1 auto; min-height: 0; padding: 18px 24px 32px; }
.mw-page-title { margin: 0; font-size: 20px; line-height: 1.35; font-weight: 650; letter-spacing: .01em; }
.mw-page-sub { margin: 3px 0 0; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-page-head { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 14px; flex-wrap: wrap; }
.mw-section { margin-top: 18px; }
.mw-section-title { margin: 0 0 8px; font-size: 13px; font-weight: 650; display: flex; align-items: center; gap: 8px; }
.mw-panel { border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); }
.mw-panel-pad { padding: 14px; }
.mw-list { display: flex; flex-direction: column; }
.mw-list-row { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-top: 1px solid var(--dsw-alias-border-l1); min-width: 0; }
.mw-list-row:first-child { border-top: 0; }
.mw-list-row:hover { background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 70%, transparent); }
.mw-list-main { flex: 1 1 auto; min-width: 0; }
.mw-list-title { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-list-sub { font-size: 11px; color: var(--dsw-alias-label-secondary); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-badge { display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 99px; font-size: 11px; line-height: 1.6; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.mw-badge-green { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent); }
.mw-badge-blue { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent); }
.mw-badge-orange { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent); }
.mw-badge-yellow { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 20%, transparent); }
.mw-badge-red { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 13%, transparent); }
.mw-badge-gray { color: var(--dsw-alias-state-idle-primary); background: var(--dsw-alias-bg-layer-2); }
.mw-badge-purple { color: #72519a; background: rgba(134, 92, 186, .15); }
.mw-empty { padding: 22px 18px; text-align: center; color: var(--dsw-alias-label-secondary); border: 1px dashed var(--dsw-alias-border-l1); border-radius: 9px; font-size: 12px; line-height: 1.7; }
.mw-empty strong { display: block; color: var(--dsw-alias-label-primary); font-size: 13px; margin-bottom: 3px; }
.mw-grid2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
.mw-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.mw-grid4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.mw-dashboard { max-width: 1260px; margin: 0 auto; }
.mw-dashboard .mw-page-head { align-items: center; margin: 6px 0 22px; }
.mw-dashboard .mw-page-title { font-size: 24px; }
.mw-dashboard .mw-page-head .mw-btn, .mw-topbar > .mw-btn { min-height: 34px; padding: 6px 13px; font-size: 13px; gap: 7px; }
.mw-home-grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(300px, 1fr); gap: 20px; align-items: start; }
.mw-home-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; }
.mw-home-panel { padding: 18px 20px 10px; min-width: 0; border-radius: 14px; box-shadow: 0 2px 5px #15274906; }
.mw-home-head { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; min-height: 28px; }
.mw-home-head h3 { margin: 0; font-size: 15px; }
.mw-home-head > svg, .mw-dashboard .mw-btn-ghost { color: var(--mw-accent); }
.mw-count { border-radius: 6px; min-width: 21px; padding: 1px 6px; text-align: center; background: var(--mw-tint); color: var(--mw-accent); font-size: 12px; font-weight: 600; }
.mw-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; margin: 4px 0 12px; }
.mw-week button { border: 0; border-radius: 10px; padding: 8px 0 6px; display: grid; justify-items: center; grid-template-rows: 19px 29px 5px; color: var(--dsw-alias-label-secondary); background: transparent; font-size: 12px; }
.mw-week b { color: var(--dsw-alias-label-primary); font-size: 17px; font-variant-numeric: tabular-nums; }
.mw-week i { background: var(--mw-accent); width: 5px; border-radius: 50%; }
.mw-week button:is(:hover,[aria-current]) { background: var(--mw-tint); }
.mw-week button[aria-pressed=true] { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-week [aria-pressed=true] b { color: inherit; }
.mw-week [aria-pressed=true] i { background: currentColor; }
.mw-agenda-empty, .mw-home-panel .mw-empty-inline { border-top: 1px solid var(--dsw-alias-border-l1); padding: 22px 4px; }
.mw-home-panel .mw-empty-inline { font-size: 13px; line-height: 1.8; }
.mw-agenda-empty { display: grid; justify-items: center; gap: 6px; padding-bottom: 12px; }
.mw-empty-icon { color: var(--mw-accent); background: var(--mw-tint); padding: 11px; border-radius: 16px; margin-bottom: 4px; }
.mw-home-row, .mw-home-row button { text-align: left; background: transparent; border: 0; padding: 0; }
.mw-home-row { width: 100%; display: flex; align-items: center; gap: 12px; padding: 14px 0; border-top: 1px solid var(--dsw-alias-border-l1); }
.mw-home-row input { accent-color: var(--mw-accent); flex: none; width: 16px; height: 16px; margin: 0; cursor: pointer; }
.mw-home-row .mw-list-title, .mw-home-row .mw-list-sub { display: block; }
.mw-home-row .mw-list-title { font-size: 14px; }
.mw-home-row .mw-list-sub { font-size: 12px; }
.mw-home-row .mw-list-sub:empty { display: none; }
.mw-home-row > svg { color: var(--dsw-alias-label-secondary); }
.mw-home-row:hover .mw-list-title { color: var(--mw-accent); }
.mw-dateblock { flex: 0 0 58px; font-weight: 600; color: var(--mw-accent); font-variant-numeric: tabular-nums; border-right: 2px solid var(--mw-tint); }
.mw-tabstrip { display: flex; flex-wrap: wrap; align-items: center; gap: 3px; border-bottom: 1px solid var(--dsw-alias-border-l1); margin-bottom: 12px; }
.mw-tab { border: 0; background: transparent; padding: 7px 10px 8px; color: var(--dsw-alias-label-secondary); border-bottom: 2px solid transparent; margin-bottom: -1px; font-size: 12px; }
.mw-tab:hover { color: var(--dsw-alias-label-primary); }
.mw-tab.mw-active { color: var(--dsw-alias-label-primary); border-bottom-color: var(--dsw-alias-brand-primary); font-weight: 600; }
.mw-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 3px; padding: 5px 6px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-toolbtn { border: 0; background: transparent; border-radius: 5px; min-width: 27px; height: 27px; padding: 0 6px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.mw-toolbtn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.mw-toolbtn.mw-on { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, transparent); color: var(--dsw-alias-label-primary); }
.mw-toolsep { width: 1px; height: 16px; background: var(--dsw-alias-border-l1); margin: 0 3px; }
.mw-record-shell { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.mw-record-head { flex: 0 0 auto; padding: 10px 16px 8px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-record-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.mw-record-title { border: 1px solid transparent; background: transparent; font-size: 20px; font-weight: 650; padding: 2px 5px; border-radius: 5px; min-width: 120px; flex: 1 1 260px; }
.mw-record-title:hover, .mw-record-title:focus { border-color: var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); outline: none; }
.mw-save-state { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; font-size: 11px; }
.mw-save-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); }
.mw-save-state.error .mw-save-dot { background: var(--dsw-alias-state-error-primary); }
.mw-save-state.saving .mw-save-dot { background: var(--dsw-alias-state-warn-primary); }
.mw-record-body { flex: 1 1 auto; min-height: 0; display: grid; }
.mw-rail { display: flex; flex-direction: column; min-height: 0; min-width: 0; border-right: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-rail-head { padding: 8px 10px; font-size: 11px; color: var(--dsw-alias-label-secondary); display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.mw-rail-list { overflow: auto; min-height: 0; padding: 4px; }
.mw-rail-item { display: block; width: 100%; text-align: left; border: 0; background: transparent; border-radius: 6px; padding: 6px 7px; }
.mw-rail-item:hover { background: var(--dsw-alias-bg-layer-2); }
.mw-rail-item.mw-on { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent); }
.mw-rail-item .t { display: block; font-size: 12px; font-weight: 550; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mw-rail-item .m { display: block; font-size: 10px; color: var(--dsw-alias-label-secondary); margin-top: 2px; }
.mw-center { min-width: 0; min-height: 0; display: flex; flex-direction: column; background: var(--dsw-alias-bg-base); }
.mw-editor-wrap { position: relative; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.mw-editor { flex: 1 1 auto; min-height: 160px; overflow: auto; padding: 18px 24px 80px; outline: none; }
:is(.mw-editor, .mw-source-content) { font-size: 14px; line-height: 1.85; white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-editor:empty::before { content: attr(data-placeholder); color: var(--dsw-alias-state-idle-primary); pointer-events: none; }
:is(.mw-editor, .mw-source-content, .mw-body-prose:where([contenteditable])) h1 { font-size: 21px; line-height: 1.4; margin: 14px 0 7px; }
:is(.mw-editor, .mw-source-content, .mw-body-prose:where([contenteditable])) h2 { font-size: 18px; line-height: 1.4; margin: 13px 0 6px; }
:is(.mw-editor, .mw-source-content, .mw-body-prose:where([contenteditable])) h3 { font-size: 15px; line-height: 1.4; margin: 12px 0 5px; }
:is(.mw-editor, .mw-source-content) p { margin: 0 0 6px; }
:is(.mw-editor, .mw-source-content) :is(ul, ol) { padding-left: 25px; margin: 5px 0 9px; }
:is(.mw-editor, .mw-source-content) li { margin: 2px 0; }
:is(.mw-editor, .mw-source-content) blockquote { margin: 8px 0; padding: 4px 12px; border-left: 3px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
.mw-selection-bar { position: fixed; z-index: 80; display: flex; align-items: center; gap: 2px; padding: 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-overlay); box-shadow: 0 5px 20px rgba(0,0,0,.18); flex-wrap: wrap; max-width: 430px; }
.mw-annbtn { border: 0; border-radius: 5px; padding: 4px 7px; font-size: 11px; background: transparent; color: var(--dsw-alias-label-primary); white-space: nowrap; }
.mw-annbtn:hover { background: var(--dsw-alias-bg-layer-2); }
.mw-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 4px; }
.mw-dot.green { background: #3e986d; } .mw-dot.blue { background: #3f7fca; } .mw-dot.orange { background: #cf8a36; } .mw-dot.red { background: #ca5252; } .mw-dot.yellow { background: #d2a72d; } .mw-dot.gray { background: #89919c; }
.mw-side { min-width: 0; min-height: 0; display: flex; flex-direction: column; border-left: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-side-head { flex: 0 0 auto; display: flex; align-items: center; gap: 4px; padding: 7px 9px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.mw-side-tabs { display: flex; gap: 2px; align-items: center; flex: 1 1 auto; flex-wrap: wrap; }
.mw-side-tab { border: 0; background: transparent; border-radius: 5px; padding: 4px 7px; font-size: 11px; color: var(--dsw-alias-label-secondary); }
.mw-side-tab.mw-on { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-weight: 600; }
.mw-side-scroll { flex: 1 1 auto; overflow: auto; min-height: 0; padding: 8px; }
.mw-side-foot { flex: 0 0 auto; padding: 7px 8px; border-top: 1px solid var(--dsw-alias-border-l1); display: flex; flex-wrap: wrap; gap: 5px; }
.mw-resizer { flex: 0 0 4px; cursor: col-resize; background: transparent; position: relative; z-index: 2; }
.mw-resizer:hover, .mw-resizer.mw-dragging { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent); }
.mw-item-card { border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; padding: 8px; background: var(--dsw-alias-bg-base); margin-bottom: 7px; }
.mw-item-head { display: flex; align-items: center; gap: 5px; margin-bottom: 5px; }
.mw-item-index { font-size: 11px; color: var(--dsw-alias-label-secondary); min-width: 16px; }
.mw-compact-label { display: block; font-size: 10px; color: var(--dsw-alias-label-secondary); margin-bottom: 2px; }
.mw-mini-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 5px 6px; }
.mw-mini-grid .mw-span2 { grid-column: 1 / -1; }
.mw-action-fields { display: flex; flex-direction: column; gap: 5px; }
.mw-action-top-grid { display: grid; gap: 5px 6px; }
.mw-action-short-grid { display: grid; gap: 5px 6px; }
.mw-action-fields .mw-field { gap: 3px; }
.mw-action-plan { resize: vertical; min-height: 28px; line-height: 1.5; }
.mw-quote { font-size: 11px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); border-left: 2px solid var(--dsw-alias-border-l2); padding: 4px 6px; border-radius: 3px; margin: 4px 0 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-drag-handle { cursor: grab; color: var(--dsw-alias-state-idle-primary); font-size: 13px; padding: 0 2px; user-select: none; }
.mw-drop-target { outline: 2px solid var(--dsw-alias-brand-primary); }
.mw-modal-backdrop { position: fixed; inset: 0; z-index: 120; background: rgba(16, 21, 27, .42); display: flex; align-items: center; justify-content: center; padding: 22px; }
.mw-modal { max-width: min(1040px, 96vw); max-height: 90vh; min-width: min(460px, 92vw); display: flex; flex-direction: column; background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; box-shadow: 0 20px 60px rgba(0,0,0,.28); overflow: hidden; }
.mw-modal-head { display: flex; align-items: center; gap: 10px; padding: 12px 15px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.mw-modal-head h2 { margin: 0; font-size: 15px; flex: 1 1 auto; }
.mw-modal-body { padding: 18px; overflow: auto; min-height: 0; }
.mw-modal-foot { justify-content: flex-end; padding: 10px 15px; border-top: 1px solid var(--dsw-alias-border-l1); display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.mw-toast { position: fixed; right: 18px; bottom: 18px; z-index: 320; max-width: min(440px, 86vw); padding: 9px 12px; border-radius: 8px; background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l2); box-shadow: 0 6px 24px rgba(0,0,0,.2); font-size: 12px; white-space: pre-wrap; }
.mw-toast.error { border-color: var(--dsw-alias-state-error-primary); }
.mw-notice { padding: 8px 10px; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); font-size: 12px; line-height: 1.6; white-space: pre-wrap; }
.mw-notice.warn { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, var(--dsw-alias-bg-layer-1)); }
.mw-notice.error { border-color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-state-error-primary); }
.mw-notice.info { border-color: var(--dsw-alias-border-l1); }
.mw-checklist { display: flex; flex-direction: column; gap: 5px; }
.mw-check-row { display: flex; align-items: center; gap: 6px; font-size: 12px; }
.mw-empty-inline { font-size: 11px; color: var(--dsw-alias-label-secondary); padding: 4px 0; }
.mw-chip-remove { border: 0; background: transparent; padding: 0; color: var(--dsw-alias-label-secondary); }
.mw-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.mw-table th, .mw-table td { text-align: left; padding: 6px 7px; border-bottom: 1px solid var(--dsw-alias-border-l1); vertical-align: top; }
.mw-table th { font-weight: 600; color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap; }
.mw-table tr:last-child td { border-bottom: 0; }
.mw-signal { display: inline-flex; align-items: center; gap: 4px; }
.mw-signal.red { color: var(--dsw-alias-state-error-primary); }
.mw-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; }
.mw-divider { border: 0; border-top: 1px solid var(--dsw-alias-border-l1); margin: 14px 0; }
.mw-details { border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; padding: 8px 10px; }
.mw-details summary { cursor: pointer; font-weight: 550; font-size: 12px; }
.mw-pre { white-space: pre-wrap; overflow-wrap: anywhere; margin: 0; font-size: 12px; line-height: 1.75; color: var(--dsw-alias-label-primary); }
.mw-focus-root { position: fixed; inset: 0; z-index: 200; background: var(--dsw-alias-bg-base); display: flex; flex-direction: column; }
.mw-ai-busy { display: inline-flex; align-items: center; gap: 6px; }
.mw-spinner { display: inline-block; width: 12px; height: 12px; border: 2px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-brand-primary); border-radius: 50%; animation: mwspin .9s linear infinite; }
@keyframes mwspin { to { transform: rotate(360deg); } }
.mw-root ::highlight(mw-decision) { background-color: rgba(70, 160, 110, .25); }
.mw-root ::highlight(mw-action) { background-color: rgba(66, 128, 215, .23); }
.mw-root ::highlight(mw-followup) { background-color: rgba(225, 145, 50, .27); }
.mw-root ::highlight(mw-irrelevant) { background-color: rgba(132, 140, 154, .35); }
.mw-root ::highlight(mw-highlight) { background-color: rgba(232, 197, 62, .33); }
@media (max-width: 1050px) {

  .mw-grid4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mw-record-left.collapsed .mw-rail-list, .mw-record-left.collapsed .mw-rail-head { display: none; }
}
@media (max-width: 780px) {
  .mw-page { padding: 14px; }
  .mw-grid2, .mw-grid3 { grid-template-columns: minmax(0, 1fr); }
  .mw-editor { padding: 14px 14px 70px; }
  .mw-side { min-width: 0; }
  .mw-hide-narrow { display: none !important; }
}
.mw-filters .mw-select { width: 150px; }
.mw-filters input[type=date] { width: 128px; min-width: 0; }
.mw-meeting-list { overflow: auto; }
.mw-result-line { display:block; width:100%; margin:8px 0; padding:8px 12px; border:0; border-radius:6px; color:inherit; font:inherit; line-height:1.7; text-align:left; overflow-wrap:anywhere; background:var(--dsw-alias-bg-layer-2); }
button.mw-result-line:hover { background:var(--mw-tint); cursor:pointer; }
.mw-result-line mark { color:#402900; background:#ffe199; border-radius:3px; }
.mw-meeting-list td { padding: 12px; vertical-align: middle; }
.mw-meeting-list th { padding: 10px 12px; font-size: 12px; background: var(--dsw-alias-bg-layer-2); }
.mw-meeting-list tbody tr:hover { background: var(--mw-tint); }
.mw-meeting-list td:first-child button { overflow-wrap: anywhere; }
.mw-root :is(button, .mw-btn) { transition: background-color .14s, color .14s, border-color .14s; }
@container workbench (max-width: 950px) {
  .mw-nav { order: 3; width: 100%; flex-wrap: nowrap; overflow: auto; padding: 4px; }
  .mw-topbar { gap: 5px; padding: 10px 14px 5px; }
  .mw-navbtn { flex: 1 0 auto; justify-content: center; padding: 6px 8px; }
}
@container workbench (max-width: 780px) {
  .mw-home-grid, .mw-home-stack { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .mw-page { padding: 14px; }
  .mw-page-head { gap: 10px; }
  .mw-filters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mw-filters > div, .mw-filters .mw-select { grid-column: 1 / -1; width: 100%; }
  .mw-filters label { gap: 4px; }
  .mw-filters input[type=date] { flex: 1; padding-inline: 4px; font-size: 12px; }
  .mw-meeting-list :is(table, tbody) { display: block; }
  .mw-meeting-list thead { display: none; }
  .mw-meeting-list tr { display: grid; grid-template-columns: minmax(0, 1fr) auto; padding: 12px; gap: 8px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
  .mw-meeting-list td { border: 0; padding: 0; overflow-wrap: anywhere; }
  .mw-meeting-list td:first-child { min-width: 0 !important; }
  .mw-meeting-list td:nth-child(3) { grid-column: 2; grid-row: 1; }
  .mw-meeting-list td:nth-child(4), .mw-meeting-list td:last-child { grid-column: 1 / -1; }
}
@container workbench (max-width: 560px) {
  .mw-nav { padding: 0; }
  .mw-navbtn { padding: 5px 2px; }
  .mw-dashboard .mw-page-head { margin: 0 0 14px; }
  .mw-dashboard .mw-page-head > .mw-row { width: 100%; }
  .mw-dashboard .mw-page-head .mw-btn { flex: 1; }
  .mw-home-panel { padding: 12px 12px 6px; }
  .mw-home-head, .mw-home-row { gap: 6px; }
  .mw-week { gap: 2px; }
  .mw-home-row > svg { display: none !important; }
  .mw-dateblock { flex-basis: 50px; }
  .mw-filters input[type=date] { font-size: 11px; }
}
`


/* ---- 15-editor-styles.js ---- */
// Match Harness compact controls and segmented tabs, with fallbacks for older hosts.
const MW_EDITOR_STYLE = MW_BASE_STYLE + `
.mw-detail {
  --line: var(--dsw-alias-border-l2);
  --hover: var(--dsw-alias-interactive-bg-hover, var(--mw-tint));
  --surface: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --radius: var(--dsw-radius-sm, 6px);
  --muted: var(--dsw-alias-label-secondary);
}
.mw-detail .mw-btn, .mw-detail .mw-toolbtn, .mw-detail .mw-iconbtn {
  min-height: 28px; font-size: 12px; line-height: 18px; border-radius: var(--radius);
}
.mw-detail .mw-btn:not(.mw-btn-ghost,.mw-btn-primary) {
  background: transparent; border-color: transparent;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, .5px) var(--dsw-alias-border-l3, var(--line));
}
.mw-detail .mw-iconbtn { width: 28px; flex: none; }
.mw-detail .mw-toolbtn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; flex: none; white-space: nowrap; }
.mw-detail :is(.mw-btn:not(.mw-btn-primary),.mw-toolbtn,.mw-iconbtn,.mw-annbtn):hover:not(:disabled),
.mw-detail .mw-toolbtn[aria-pressed=true] { color: var(--dsw-alias-label-primary); background: var(--hover); }
.mw-detail .mw-btn-primary:hover:not(:disabled) { filter: none; }
.mw-detail :is(.mw-input,.mw-textarea,.mw-select) { min-width: 0; border-radius: var(--radius); border-color: var(--line); }
.mw-detail :is(.mw-input,.mw-textarea,.mw-select):focus { border-color: var(--mw-accent); box-shadow: 0 0 0 2px var(--mw-tint); }
.mw-detail .mw-badge-gray { color: var(--muted); background: var(--surface); }
.mw-detail .mw-toolbtn:focus-visible { outline-offset: -2px; }
.mw-detail .mw-record-head { border: none; padding: 6px 16px 0; }
.mw-detail:has(.mw-focus-root) .mw-record-head .mw-meeting-switch { display: none; }
.mw-meeting-switch { display: inline-flex; flex: none; gap: 2px; border: 1px solid var(--line); border-radius: 7px; }
.mw-meeting-switch button:disabled { opacity: .32; }
.mw-switch-picker { position: relative; display: flex; }
.mw-switch-list {
  position: absolute; z-index: 30; top: calc(100% + 5px); left: 0; width: 330px; max-height: min(280px, 45vh);
  overflow: auto; overscroll-behavior: contain; padding: 4px; border: 1px solid var(--line);
  border-radius: 9px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 6px 24px #0002;
}
.mw-switch-list button {
  display: flex; align-items: center; gap: 12px; width: 100%; padding: 7px 9px; text-align: left;
  background: transparent; border: 0; border-radius: var(--radius); white-space: nowrap; outline-offset: -2px;
}
.mw-switch-list button span:first-child { color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.mw-switch-list button span:last-child { overflow: hidden; text-overflow: ellipsis; }
.mw-switch-list button:hover { background: var(--hover); }
.mw-switch-list button[aria-current], .mw-switch-picker button[aria-expanded=true] { background: var(--mw-tint); color: var(--mw-accent); }
.mw-body-focus .mw-body-heading strong { max-width: min(42%, 480px); }
.mw-detail .mw-record-title { font-size: 18px; font-weight: 600; }
.mw-detail .mw-save-state { color: var(--muted); font-size: 12px; }
.mw-detail-tabs { padding: 0 16px; flex: none; border-color: var(--line); }
.mw-detail-tabs .mw-tab { font-size: 13px; padding: 6px 12px; white-space: nowrap; }
.mw-detail-tabs .mw-tab.mw-active { font-weight: 500; }
.mw-detail-tabs .mw-tab:hover { background: var(--hover); border-radius: var(--radius) var(--radius) 0 0; }
.mw-record-body, .mw-minutes-layout { position: relative; }
.mw-record-body { grid-template-rows: minmax(0, 1fr); }
.mw-editor-wrap { container: editor / inline-size; }
.mw-detail .mw-toolbar, .mw-minutes-bar, .mw-find, .mw-editor-footer {
  display: flex; align-items: center; flex: none; gap: 6px; padding: 7px 16px;
  background: var(--dsw-alias-bg-base); border-bottom: 1px solid var(--line);
}
.mw-detail .mw-toolbar { flex-wrap: nowrap; }
.mw-format-tools, .mw-record-tools, .mw-sections { display: flex; align-items: center; gap: 2px; }
.mw-format-tools { flex: 1; overflow: auto; scrollbar-width: thin; }
.mw-record-tools { flex: none; }
.mw-detail .mw-toolsep { flex: none; background: var(--line); margin: 0 4px; }
.mw-detail .mw-editor { min-height: 0; padding: 26px max(24px, (100% - 780px) / 2) 64px; font-size: 15px; line-height: 1.9; }
.mw-detail .mw-editor:empty::before { color: var(--muted); }
.mw-detail .mw-editor::highlight(mw-search) { background: var(--dsw-static-amber-400, #f7ad31); color: #171717; }
.mw-find { flex-wrap: wrap; background: var(--surface); }
.mw-find .mw-input { flex: 1 1 110px; }
.mw-editor-footer { color: var(--muted); border-top: 1px solid var(--line); border-bottom: none; padding-block: 4px; font-size: 12px; gap: 16px; }
.mw-focus-head strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-focus-head .mw-btn { flex: none; }
.mw-detail .mw-selection-bar { background: var(--dsw-alias-bg-layer-3); border-radius: var(--dsw-radius-md, 8px); }
.mw-detail .mw-annbtn { padding: 5px 10px; font-size: 12px; }
.mw-detail .mw-side { border-color: var(--line); }
.mw-detail .mw-side-head { padding: 5px 10px; border-color: var(--line); }
.mw-detail .mw-side-tabs, .mw-sections { padding: 2px; border-radius: var(--dsw-radius-lg, 10px); background: var(--surface); }
.mw-detail .mw-side-tab, .mw-sections .mw-toolbtn {
  flex: 1; height: 30px; border-radius: var(--dsw-radius-md, 8px); font-size: 12px; padding: 0 6px; white-space: nowrap;
}
.mw-detail .mw-side-tab.mw-on, .mw-detail .mw-sections .mw-toolbtn[aria-current] {
  background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-primary);
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l3); font-weight: 500;
}
.mw-detail .mw-side-scroll .mw-empty { border: none; }
.mw-detail .mw-side-scroll { padding: 12px; }
.mw-detail .mw-side-foot { padding: 8px 12px; }
.mw-side .mw-grid2 { grid-template-columns: minmax(0,1fr); }
.mw-detail .mw-item-card { padding: 12px; border-color: var(--line); }
.mw-detail .mw-item-head .mw-badge { white-space: normal; }
.mw-drawer-mask { position: absolute; inset: 0; z-index: 3; border: none; background: rgba(0,0,0,.18); }
.mw-body-edit { container: resolution / inline-size; }
.mw-root:has(.mw-body-focus) > .mw-topbar,
.mw-detail:has(.mw-body-focus) > :is(.mw-record-head,.mw-detail-tabs),
.mw-minutes:has(.mw-body-focus) :is(.mw-minutes-bar,.mw-sections),
.mw-draft-scroll:has(.mw-body-focus) > [data-section]:not([data-section=res]) { display: none; }
.mw-draft .mw-draft-scroll:has(.mw-body-focus) {
  flex: 1; padding: 0 max(12px, (100% - 1040px) / 2);
}
.mw-draft .mw-draft-scroll > [data-section=res]:has(.mw-body-focus) {
  height: 100%; padding: 12px 0; border: 0;
}
.mw-body-focus { display: flex; flex-direction: column; height: 100%; }
.mw-body-focus > .mw-body-paper { flex: 1; overflow: auto; overscroll-behavior: contain; }
.mw-body-focus .mw-body-prose[contenteditable] { min-height: 100%; font-size: 16px; }
.mw-body-heading { flex-wrap: wrap; margin-bottom: 12px; font-size: 15px; gap: 10px; }
.mw-body-tools, .mw-body-group { display: flex; align-items: center; gap: 2px; }
.mw-body-tools {
  position: sticky; top: 0; z-index: 1; flex-wrap: wrap; gap: 6px;
  background: var(--dsw-alias-bg-layer-1); border-bottom: 1px solid var(--line); padding: 5px 0;
}
.mw-body-group:first-child { border-right: 1px solid var(--line); padding-right: 6px; }
.mw-body-actions { margin-left: auto; flex-wrap: wrap; gap: 6px; }
.mw-tool-menu { position: relative; }
.mw-tool-options:not([hidden]) {
  display: grid; position: absolute; top: calc(100% + 4px); z-index: 6; min-width: 126px;
  border: 1px solid var(--line); border-radius: 8px; padding: 4px; background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 6px 20px #0002; max-height: 35vh; overflow: auto;
}
.mw-detail .mw-tool-options button { justify-content: flex-start; white-space: nowrap; }
.mw-detail .mw-body-tools .mw-toolbtn[aria-pressed=true] {
  color: var(--mw-accent); background: var(--mw-tint); font-weight: 600;
}
.mw-body-paper {
  position: relative; --inset: 0px;
}
.mw-body-edit:focus-within .mw-body-tools { border-color: var(--mw-accent); }
.mw-body-prose { font-size: 14px; line-height: 1.9; white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-body-prose[contenteditable] {
  padding: 20px var(--inset) 32px; min-height: clamp(280px, 40vh, 480px);
  outline: none; caret-color: var(--mw-accent); cursor: text;
}
.mw-body-placeholder { position: absolute; top: 20px; left: var(--inset); pointer-events: none;
  color: var(--muted); font-size: 14px; line-height: 1.9; }
.mw-body-paper .mw-body-prose > :first-child { margin-top: 0; }
.mw-body-levels { flex-wrap: wrap; }
@container resolution (width < 680px) {
  .mw-body-levels:first-child { flex-basis: 100%; border-right: 0; padding: 0; }
}
@container resolution (width < 430px) {
  .mw-body-actions { gap: 2px; }
  .mw-body-actions > .mw-toolbtn + .mw-toolbtn { display:none; }
  .mw-detail .mw-body-tools .mw-toolbtn { padding-inline: 3px; }
}
.mw-body-prose p, .mw-body-prose div { margin: 0 0 6px; }
.mw-body-prose:not([contenteditable]) :is(h1,h2,h3) { margin: 12px 0 6px; font-weight: 650; line-height: 1.6; }
.mw-body-prose:not([contenteditable]) h1 { font-size: 18px; }
.mw-body-prose:not([contenteditable]) h2 { font-size: 16px; }
.mw-body-prose:not([contenteditable]) h3 { font-size: 14px; }
.mw-minutes, .mw-draft { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }
.mw-minutes-bar {
  display: grid; grid-template-columns: 1fr minmax(0, 340px) 1fr;
  padding-block: 4px;
}
.mw-minutes-bar > .mw-toolbtn { justify-self: start; }
.mw-minutes-actions {
  grid-column: 3; justify-self: end; display: flex; align-items: center; gap: 6px;
}
@container workbench (width < 1040px) {
  .mw-minutes-actions .mw-action-label { display: none; }
}
.mw-minutes-bar .mw-tool-menu { z-index: 5; }
.mw-minutes-layout .mw-editor-footer { gap: 4px; padding: 3px 0; background: transparent; }
.mw-body-edit:not(.mw-body-focus) > .mw-editor-footer { background: var(--dsw-alias-bg-layer-1); }
@container draft (width >= 480px) {
  .mw-body-edit:not(.mw-body-focus) > .mw-editor-footer { position: sticky; bottom: 0; }
}
.mw-draft .mw-draft-scroll > [data-section=res] { padding-block: 0; border-top: 0; }
.mw-draft-scroll, .mw-body-paper { scroll-padding-block: 50px 42px; }
.mw-detail-tabs .mw-save-dot { display:inline-block; vertical-align:middle; background:var(--dsw-alias-state-success-primary,#25a36a); }
.mw-detail .mw-source-content, .mw-detail .mw-body-prose[contenteditable] { line-height: 1.8; }
.mw-source-content > :first-child { margin-top: 0; }
.mw-source-scroll { flex: 1; padding: 20px 0; color: color-mix(in srgb, var(--dsw-alias-label-primary) 78%, var(--muted)); }
.mw-source-title > .mw-row { gap: 2px; }
.mw-source-title strong { white-space:nowrap; }
.mw-source-title .mw-iconbtn[aria-pressed=true] { background: var(--mw-tint); color: var(--mw-accent); }

.mw-minutes > .mw-notice { margin: 6px 12px 0 !important; max-height: 18%; overflow: auto; flex-shrink: 1; }
.mw-minutes-layout { flex: 1 0 45%; min-height: 0; display: flex; }
.mw-source { display:flex; flex-direction:column; flex:none; width: clamp(290px, 32%, 480px); padding: 0 12px; border-right: 1px solid var(--line); background: var(--surface); overflow-wrap: anywhere; }
.mw-source.mw-source-split { position: static; padding-inline: 14px; }
.mw-resizer.mw-source-divider { flex-basis: 8px; touch-action: none; }
.mw-source-divider::after {
  content: ""; position: absolute; left: 2px; top: calc(50% - 20px);
  width: 4px; height: 40px; border-radius: 2px; background: var(--muted);
}
.mw-source-title { padding: 5px 0; border-bottom: 1px solid var(--line); }
.mw-source-search { gap: 2px; margin: 5px 0; }
.mw-source-search .mw-input { flex: 1; min-width: 0; width: 0; padding: 4px 6px; }
.mw-source-search .mw-xs { white-space: nowrap; font-variant-numeric: tabular-nums; }
.mw-source-content .mw-match { background: #ffe28b; color: #322300; }
.mw-source-content .mw-match.mw-current { background: #e77924; color: #181000; }
.mw-zoom { display: inline-flex; align-items: center; flex: none; font-variant-numeric: tabular-nums; }
.mw-detail .mw-zoom .mw-toolbtn { padding: 0 3px; min-width: 24px; font-size: 16px; }
.mw-detail .mw-zoom .mw-toolbtn:nth-child(2) { min-width: 42px; font-size: 12px; }
.mw-editor-footer { flex-wrap: wrap; }
.mw-draft { background: var(--dsw-alias-bg-layer-1); container: draft / inline-size; }
.mw-sections { width: min(340px, 100%); }
.mw-draft-scroll { position: relative; padding: 0 max(22px, (100% - 840px) / 2); }
.mw-draft .mw-draft-scroll > [data-section=act] { padding-bottom: 52px; }
.mw-draft-scroll > [data-section] { padding: 20px 0; outline: none; }
.mw-draft-scroll > [data-section] + [data-section] { border-top: 1px solid var(--line); }
.mw-doc-heading, .mw-draft .mw-section-title, [data-section=res] > .mw-row:first-child { margin-bottom: 14px; font-size: 15px; }
.mw-draft .mw-field { gap: 6px; }
.mw-draft :is(.mw-textarea,.mw-input) { font-size: 14px; padding: 7px 10px; }
.mw-draft .mw-textarea { field-sizing: content; min-height: 60px; max-height: 45vh; line-height: 1.75; }
.mw-draft-scroll > .mw-empty { border: none; margin: 12% auto 0; font-size: 14px; max-width: 460px; }
.mw-draft-scroll > .mw-empty strong { font-size: 18px; margin-bottom: 8px; }
.mw-draft-scroll > .mw-empty .mw-btn { margin-top: 10px; height: 36px; padding-inline: 14px; font-size: 14px; }
@container editor (width < 610px) {
  .mw-detail .mw-toolbar { padding-inline: 6px; }
  .mw-shortcuts { display: none; }
  .mw-detail .mw-editor { padding: 16px 16px 40px; }
  .mw-find .mw-input { flex-basis: 50%; }
}
@container draft (width < 620px) {
  .mw-draft-scroll { padding-inline: 14px; }
  .mw-draft .mw-grid2, .mw-draft .mw-grid3 { grid-template-columns: minmax(0,1fr); }
  .mw-draft :is(.mw-action-top-grid,.mw-action-short-grid) { grid-template-columns: minmax(0,1fr) !important; }
}
@container workbench (width < 900px) {
  .mw-minutes-bar { grid-template-columns: auto 1fr; }
  .mw-minutes-actions { grid-column: 2; gap: 3px; }
  .mw-sections { grid-column: 1 / -1; grid-row: 2; justify-self: center; }
  .mw-detail .mw-sections .mw-toolbtn { padding: 0 3px; }
  .mw-source { position: absolute; inset: 0 auto 0 0; width: min(100%, 420px); z-index: 4; }
}
@container workbench (width < 800px) {
  .mw-record-body > .mw-side { position: absolute; inset: 0 0 0 auto; z-index: 4; }
  .mw-detail-tabs { flex-wrap: nowrap; overflow: auto; padding-inline: 5px; scrollbar-width: thin; }
  .mw-detail-tabs .mw-tab { padding: 8px; }
  .mw-focus-head .mw-muted { display: none; }
  .mw-detail .mw-record-head { padding: 6px 10px 2px; }
  .mw-detail .mw-record-title-row { gap: 6px; }
  .mw-detail .mw-record-title { flex-basis: 135px; font-size: 16px; }
  .mw-minutes-bar { padding: 5px 8px; gap: 3px; }
}
@container workbench (width < 560px) {
  .mw-detail .mw-record-title { flex-basis: calc(100% - 134px); }
  .mw-minutes-actions > .mw-btn-ghost { padding-inline:5px; }
  .mw-minutes-actions > .mw-btn-primary { padding-inline:7px; }
  .mw-detail-tabs .mw-tab { padding: 6px; }
  .mw-detail .mw-save-state { margin-left: auto; }
  .mw-minutes-bar .mw-toolsep { display: none; }
  .mw-minutes-actions { flex-wrap: wrap; justify-content: flex-end; }
}

.mw-generation .mw-modal-body { display:flex; flex-direction:column; height:min(60vh,580px); gap:12px; }
.mw-gen-progress { background:var(--mw-tint); border-radius:8px; padding:10px 12px; }
.mw-gen-progress > .mw-row:first-child { min-height:26px; font-weight:500; }
.mw-gen-step { margin:5px 0 0 2px; gap:10px; }
.mw-gen-ok, .mw-gen-light { display:inline-flex; color:var(--dsw-alias-state-success-primary); }
.mw-gen-light { color:var(--mw-accent); animation:mw-gen-pulse 1.6s ease-in-out infinite; }
.mw-gen-caption { min-height:28px; padding-inline:4px; }
.mw-gen-scroll { min-height:min(100px,20vh); overflow:auto; flex:1; padding:0 6px 12px; user-select:text; overflow-anchor:none; }
.mw-gen-live .mw-body-prose > :last-child::after { content:''; display:inline-block; width:2px; height:1em; vertical-align:-.12em; background:var(--mw-accent); margin-left:3px; animation:mw-gen-pulse 1s infinite; }
.mw-gen-placeholder > div { height:11px; margin:12px 0 18px; background:var(--dsw-alias-border-l2); border-radius:4px; animation:mw-gen-pulse 2s infinite; }
.mw-gen-placeholder > div:first-child { height:16px; margin-bottom:24px; }
@keyframes mw-gen-pulse { 50% { opacity:.35; } }
@media (prefers-reduced-motion: reduce) {
  .mw-gen-placeholder > div, .mw-gen-light, .mw-gen-live .mw-body-prose > :last-child::after { animation:none; }
}
`


/* ---- 16-item-styles.js ---- */
const MW_ITEM_STYLE = MW_EDITOR_STYLE + `
.mw-actions-page { padding-top: 22px; }
.mw-actions-page > * { max-width: 1100px; margin-inline: auto; }
.mw-actions-page .mw-page-head { margin-bottom: 6px; }
.mw-action-editor { container: actions / inline-size; }
.mw-action-tools { margin-bottom: 10px; }
.mw-actions-page .mw-action-tools {
  position: sticky; top: -22px; z-index: 1; padding-block: 10px;
  background: var(--dsw-alias-bg-base); border-bottom: 1px solid var(--line);
}
.mw-actions-page .mw-field { scroll-margin-block: 90px; }
body[data-ds-dark-theme] :is(.mw-follow-page,.mw-action-editor,.mw-follow-local) { color-scheme: dark; }
@container workbench (width < 781px) {
  .mw-actions-page .mw-action-tools { top: -14px; }
}
.mw-detail .mw-action-entry { padding: 10px 14px; margin-bottom: 10px; border-radius: var(--dsw-radius-md, 8px); }
.mw-action-heading, .mw-action-toggle, .mw-field-status, .mw-action-source {
  display: flex; align-items: center; gap: 8px; min-width: 0;
}
.mw-action-heading { flex-wrap: wrap; gap: 6px; }
.mw-action-heading .mw-drag-handle { font-size: 17px; color: var(--muted); }
.mw-action-number { color: var(--muted); font-variant-numeric: tabular-nums; padding: 0 2px; }
.mw-action-toggle { flex: 1 1 130px; border: 0; background: transparent; text-align: left; padding: 5px 4px; border-radius: var(--radius); }
.mw-action-toggle:hover { background: var(--hover); }
.mw-action-toggle .mw-list-title, .mw-action-toggle .mw-list-sub { display: block; }
.mw-action-toggle .mw-list-title { font-size: 14px; font-weight: 500; }
.mw-action-toggle .mw-list-sub { font-size: 12px; }
.mw-field-status { gap: 4px; color: var(--muted); font-size: 12px; }
.mw-detail .mw-action-fields { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 14px; margin: 12px 0 6px; }
.mw-action-fields .mw-field:nth-child(-n+2) { grid-column: span 2; }
.mw-action-fields .mw-field-title { display: flex; align-items: center; gap: 6px; }
.mw-missing { font-size: 11px; color: var(--dsw-alias-state-warn-primary); }
.mw-detail .mw-action-fields :is(input,textarea) { padding: 7px 9px; line-height: 20px; font-size: 14px; }
.mw-detail .mw-action-fields textarea { field-sizing: content; min-height: 36px; max-height: 220px; }
.mw-action-source { align-items: baseline; flex-wrap: wrap; border-top: 1px solid var(--line); padding-top: 8px; margin-top: 14px; font-size: 12px; color: var(--muted); }
.mw-action-source summary { cursor: pointer; white-space: nowrap; }
.mw-detail .mw-quote { font-size: 13px; padding: 8px 12px; margin-top: 8px; line-height: 1.7; }
@container actions (width < 720px) {
  .mw-detail .mw-action-fields { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 9px; }
  .mw-detail .mw-action-entry { padding: 10px; }
}
@container actions (width < 460px) {
  .mw-action-toggle { order: 1; flex-basis: 100%; }
  .mw-field-status { margin-right: auto; }
  .mw-detail .mw-action-fields :is(input,textarea) { font-size: 13px; padding: 5px 7px; }
  .mw-action-tools { gap: 5px; }
  .mw-action-tools > .mw-grow { display: none; }
  .mw-action-tools > .mw-small { margin-right: auto; }
  .mw-action-source { gap: 2px; }
}
.mw-follow-sheet, .mw-follow-local { max-width: 1040px; margin: 0 auto; container: checklist / inline-size; }
.mw-follow-sheet h1 { margin: 6px 0 22px; }
.mw-follow-local > .mw-row { margin-bottom: 12px; }
.mw-follow-columns, .mw-follow-row {
  display: grid; grid-template-columns: 32px minmax(0, 1fr) minmax(160px, 32%);
  align-items: center; gap: 12px; padding: 10px 8px;
}
.mw-follow-columns { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-follow-columns :nth-child(2), .mw-follow-columns :last-child { padding-left: 7px; }
.mw-follow-row { border-top: 1px solid var(--dsw-alias-border-l2); }
.mw-follow-local .mw-follow-row { grid-template-columns: 24px minmax(0, 1fr) 28px; gap: 4px; padding-inline: 0; }
.mw-follow-row input { width: 16px; height: 16px; margin: 0; justify-self: center; accent-color: var(--mw-accent); cursor: pointer; }
.mw-follow-text, .mw-follow-link { padding: 6px; border: 1px solid transparent; background: transparent; border-radius: var(--dsw-radius-sm, 6px); min-width: 0; }
.mw-root .mw-follow-text { width: 100%; font-size: 14px; line-height: 1.65; resize: none; field-sizing: content; overflow-wrap: anywhere; }
.mw-follow-row[data-done=true] .mw-follow-text:not(:focus) { text-decoration: line-through; color: var(--dsw-alias-label-secondary); }
.mw-follow-link { display: flex; gap: 6px; align-items: center; color: var(--dsw-alias-label-secondary); text-align: left; }
.mw-follow-source { display: grid; min-width: 0; gap: 2px; }
.mw-follow-source time { font-size: 12px; }
.mw-follow-text:hover, .mw-follow-link:hover { background: var(--dsw-alias-interactive-bg-hover, var(--mw-tint)); }
.mw-follow-text:focus { outline: none; border-color: var(--dsw-alias-border-l3); box-shadow: 0 0 0 2px var(--mw-tint); }
@container checklist (width < 560px) {
  .mw-follow-columns { display: none; }
  .mw-follow-sheet .mw-follow-row { grid-template-columns: 22px minmax(0,1fr); gap: 0 6px; padding-inline: 0; }
  .mw-follow-link { grid-column: 2; justify-self: start; max-width: 100%; font-size: 12px; }
}
`


/* ---- 17-calendar-styles.js ---- */
const MW_CALENDAR_STYLE = MW_ITEM_STYLE + `
.mw-calendar {
  --cal-line: var(--dsw-alias-border-l2);
  --cal-muted: var(--dsw-alias-label-secondary);
  --cal-hover: var(--dsw-alias-interactive-bg-hover, var(--mw-tint));
  --cal-module: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --cal-radius: var(--dsw-radius-sm, 6px);
  display: flex; flex: 1; min-height: 0; font-variant-numeric: tabular-nums;
}
.mw-calendar-main { display: flex; flex: 1; min-width: 0; flex-direction: column; padding: 0 20px 20px; overflow: auto; }
.mw-calendar-head, .mw-agenda-head { display: flex; align-items: center; gap: 6px; min-height: 76px; flex: none; }
.mw-calendar-head { flex-wrap:wrap; position: sticky; top: 0; z-index: 2; background: var(--dsw-alias-bg-base); }
.mw-calendar :is(.mw-btn,.mw-iconbtn) { height: 28px; border-radius: var(--cal-radius); }
.mw-calendar .mw-iconbtn { width: 28px; }
.mw-calendar .mw-btn {
  padding-inline: 10px; background: transparent; border-color: transparent; font-size: 12px;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, .5px) var(--dsw-alias-border-l3, var(--cal-line));
}
.mw-calendar :is(.mw-btn,.mw-iconbtn,.mw-month-title,.mw-month-options button,.mw-agenda-row):hover:not(:disabled) { background: var(--cal-hover); }
.mw-month-picker { position: relative; }
.mw-root .mw-month-title { display: flex; gap: 8px; align-items: center; background: transparent; border: none;
  padding: 4px 6px; font-size: 20px; font-weight: 600; border-radius: var(--cal-radius); white-space: nowrap; }
.mw-cal-total { font-size: 12px; color: var(--cal-muted); }
.mw-month-popup { position: absolute; top: calc(100% + 5px); left: 0; width: 248px; padding: 12px;
  background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-base)); border: 1px solid var(--cal-line);
  box-shadow: 0 6px 24px rgba(0,0,0,.13); border-radius: var(--dsw-radius-lg, 12px); text-align: center; }
.mw-month-options { display: grid; grid-template-columns: repeat(4,1fr); gap: 4px; margin-top: 10px; }
.mw-month-options button { height: 32px; background: transparent; border: none; border-radius: var(--cal-radius); }
.mw-month-options button[aria-pressed=true] { background: var(--cal-module); font-weight: 600; }
.mw-calendar-grid {
  display: grid; flex: 1 0 auto; min-height: calc(30px + var(--weeks) * 84px);
  grid-template-columns: repeat(7, minmax(0,1fr)); border: 1px solid var(--cal-line);
  border-radius: var(--dsw-radius-md, 8px); overflow: hidden;
}
.mw-cal-weekday { display: flex; align-items: center; justify-content: center; background: var(--cal-module); color: var(--cal-muted); font-size: 12px; }
.mw-cal-cell { scroll-margin-top: 76px; min-height: 84px; position: relative; display: flex; flex-direction: column; gap: 3px; padding: 5px;
  border-top: 1px solid var(--cal-line); min-width: 0; }
.mw-cal-cell:not(:nth-child(7n)) { border-right: 1px solid var(--cal-line); }
.mw-cal-cell[data-other=true] { color: var(--dsw-alias-label-tertiary, var(--cal-muted)); }
.mw-cal-cell:hover { background: var(--cal-hover); }
.mw-cal-cell[data-selected=true] { background: var(--cal-module); box-shadow: inset 0 0 0 1px var(--mw-accent); }
.mw-cal-day { display: flex; justify-content: space-between; align-items: center; padding: 0; border: none; background: transparent; }
.mw-cal-day::after { content: ''; position: absolute; inset: 0; }
.mw-calendar .mw-cal-day:focus-visible { outline: none; }
.mw-cal-day:focus-visible::after { outline: 2px solid var(--mw-accent); outline-offset: -2px; }
.mw-cal-number { display: grid; place-items: center; width: 25px; height: 25px; border-radius: 50%; font-weight: 500; }
.mw-cal-day[aria-current=date] .mw-cal-number { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-cal-count { display: none; }
.mw-root .mw-cal-event, .mw-root .mw-cal-more { position: relative; display: flex; align-items: center; gap: 4px; text-align: left;
  padding: 2px 4px; border: none; border-radius: 4px; font-size: 11px; line-height: 16px; min-width: 0; white-space: nowrap; }
.mw-root .mw-cal-event {
  --event-color: var(--dsw-alias-state-business-primary, var(--mw-accent));
  background: color-mix(in srgb, var(--event-color) 9%, transparent); color: var(--dsw-alias-label-primary);
}
.mw-cal-event:is([data-status=draft],[data-status=to-organize]) { --event-color: var(--dsw-alias-state-warn-primary); }
.mw-cal-event[data-status=completed] { --event-color: var(--dsw-alias-state-success-primary); }
.mw-cal-event[data-status=archived] { --event-color: var(--cal-muted); color: var(--cal-muted); }
.mw-cal-event::before { content: ''; width: 2px; height: 12px; border-radius: 2px; flex: none; background: var(--event-color); }
.mw-root .mw-cal-event:hover { background: color-mix(in srgb, var(--event-color) 18%, transparent); }
.mw-root .mw-cal-more { color: var(--cal-muted); background: transparent; }
.mw-root .mw-cal-more:hover { color: var(--dsw-alias-label-primary); text-decoration: underline; }
.mw-agenda { width: clamp(284px, 26%, 380px); border-left: 1px solid var(--cal-line); display: flex; flex-direction: column; }
.mw-agenda-head { margin: 0 18px; }
.mw-agenda-head h2 { display: flex; align-items: baseline; gap: 8px; margin: 0; font-size: 17px; font-weight: 600; }
.mw-agenda-head h2 span { font-size: 13px; font-weight: 400; color: var(--cal-muted); }
.mw-agenda-list { flex: 1; padding: 0 12px 12px; }
.mw-agenda-row { display: grid; gap: 6px; padding: 14px 8px; text-align: left; width: 100%; border: none;
  border-top: 1px solid var(--cal-line); background: transparent; overflow-wrap: anywhere; }
.mw-agenda-row strong { font-size: 15px; font-weight: 500; }
.mw-agenda-row .mw-row { gap: 6px; }
.mw-agenda-row :is(.mw-badge-gray,.mw-badge-idle) { color: var(--cal-muted); background: var(--cal-module); }
.mw-agenda-row .mw-badge-blue { color: var(--dsw-alias-state-business-primary); }
.mw-cal-empty { display: grid; color: var(--cal-muted); justify-items: center; gap: 10px; border-top: 1px solid var(--cal-line); padding: 42px 0; }
@container workbench (width < 1050px) {
  .mw-calendar-main { padding-inline: 12px; }
  .mw-cal-cell { padding-inline: 3px; }
  .mw-cal-event span:not(.mw-ellipsis) { display: none; }
}
@container workbench (width < 870px) {
  .mw-calendar { display: block; padding: 0 14px; }
  .mw-calendar-main { padding: 0; overflow: visible; }
  .mw-calendar-head { min-height: 58px; }
  .mw-calendar-grid { min-height: calc(30px + var(--weeks) * 48px); flex: none; }
  .mw-cal-cell { scroll-margin-top: 58px; min-height: 48px; padding: 2px; }
  .mw-root .mw-cal-event, .mw-root .mw-cal-more { display: none; }
  .mw-cal-day { align-items: center; flex-direction: column; flex: 1; justify-content: start; }
  .mw-cal-count { display: block; font-size: 10px; line-height: 15px; color: var(--cal-muted); }
  .mw-cal-count::after { content: ' 场'; }
  .mw-agenda { width: 100%; border: none; }
  .mw-agenda-head { min-height: 68px; margin: 0 4px; }
  .mw-agenda-list { padding-inline: 0; overflow: visible; }
  .mw-cal-empty { padding: 20px 0; }
}
@container workbench (width < 480px) {
  .mw-cal-total { display: none; }
  .mw-calendar-head { gap: 2px; }
  .mw-root .mw-month-title { font-size: 17px; gap: 4px; padding-inline: 2px; }
  .mw-calendar { padding-inline: 10px; }
}
`


/* ---- 18-import-styles.js ---- */
const MW_IMPORT_STYLE = MW_CALENDAR_STYLE + `
.mw-import {
  --line: var(--dsw-alias-border-l2);
  --hover: var(--dsw-alias-interactive-bg-hover, var(--mw-tint));
  --surface: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --muted: var(--dsw-alias-label-secondary);
  --radius: var(--dsw-radius-sm, 6px);
  display: flex; flex-direction: column; min-height: 0; flex: 1;
}
body[data-ds-dark-theme] .mw-import { color-scheme: dark; }
.mw-import-scroll { flex: 1; padding: 24px 28px; }
.mw-import-inner { max-width: 1100px; margin: 0 auto; }
.mw-import .mw-page-head { align-items: center; margin-bottom: 20px; }
.mw-import .mw-page-sub { font-size: 13px; }
.mw-import .mw-btn { min-height: 34px; font-size: 13px; gap: 5px; padding: 0 12px; border-radius: var(--dsw-radius-md, 8px); }
.mw-import .mw-btn-sm { min-height: 28px; font-size: 12px; padding: 0 10px; border-radius: var(--radius); }
.mw-import .mw-btn:not(.mw-btn-ghost,.mw-btn-primary) { background: transparent; border-color: transparent;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width,.5px) var(--dsw-alias-border-l3,var(--line)); }
.mw-import .mw-btn:not(.mw-btn-primary):hover:not(:disabled) { background: var(--hover); }
.mw-import .mw-btn-primary:hover:not(:disabled) { filter: none; }
.mw-import .mw-btn[aria-pressed=true] { background: var(--surface); font-weight: 500; }
.mw-import :is(.mw-input,.mw-textarea) { border-color: var(--line); min-width: 0; border-radius: var(--radius); }
.mw-import .mw-input { height: 34px; }
.mw-import .mw-notice { margin-top: 12px; overflow-wrap: anywhere; }
.mw-import-setup { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; padding-bottom: 18px; border-bottom: 1px solid var(--line); }
.mw-import-switch { display: inline-flex; padding: 2px; gap: 2px; border-radius: var(--dsw-radius-lg,10px); background: var(--surface); }
.mw-import-switch button { display: flex; align-items: center; justify-content: center; gap: 6px; height: 30px; padding: 0 15px;
  border: 0; border-radius: var(--dsw-radius-md,8px); background: transparent; color: var(--muted); }
.mw-import-switch button:hover, .mw-import-switch button[aria-pressed=true] { color: var(--dsw-alias-label-primary); }
.mw-import-switch button[aria-pressed=true] { background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-base)); font-weight: 500;
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l3); }
.mw-connection, .mw-import-filename { display: flex; align-items: center; gap: 6px; min-width: 0; color: var(--muted); }
.mw-connection { font-size: 12px; margin-left: 6px; }
.mw-import-range, .mw-import-connect, .mw-import-file, .mw-import-filters {
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
}
.mw-import-dates { display: grid; grid-template-columns: minmax(0, 150px) auto minmax(0, 150px); gap: 9px; align-items: center; }
.mw-import-range > .mw-btn { margin-left: auto; }
.mw-range-error { font-size: 12px; color: var(--dsw-alias-state-error-primary); }
.mw-import-connect { color: var(--muted); padding: 12px; background: var(--surface); border-radius: var(--radius); }
.mw-import-file { padding: 12px 14px; border-radius: var(--dsw-radius-md,8px); background: var(--surface); }
.mw-import-filename { flex: 1; }
.mw-import-file[data-loaded=false] { flex-direction: column; padding: 36px 12px; background: transparent; border: 1px dashed var(--dsw-alias-border-l3); }
.mw-import-file[data-loaded=false] .mw-import-filename { flex-direction: column; max-width: 100%; gap: 12px; }
.mw-import-file[data-drag=true] { outline: 1px solid var(--mw-accent); background: var(--mw-tint); }
.mw-import-empty { display: grid; justify-items: center; gap: 12px; padding: 48px 12px; color: var(--muted); text-align: center; }
.mw-import-results { margin-top: 18px; }
.mw-import-results h2 { font-size: 16px; font-weight: 600; margin: 0; }
.mw-import-filters { margin: 10px 0 14px; justify-content: space-between; }
.mw-import-search { position: relative; width: min(260px,100%); }
.mw-import-search svg { position: absolute; top: 10px; left: 10px; pointer-events: none; color: var(--muted); }
.mw-import-search input { padding-left: 32px; }
.mw-import-day + .mw-import-day { margin-top: 12px; }
.mw-import-day-title { display: flex; align-items: center; gap: 10px; background: var(--surface); padding: 7px 12px; font-size: 12px; font-weight: 500; border-radius: var(--radius); }
.mw-import-day-title span { color: var(--muted); font-weight: 400; }
.mw-import-row { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 0 10px; padding: 0 10px; }
.mw-import-row + .mw-import-row { border-top: 1px solid var(--line); }
.mw-import-row:hover { background: var(--hover); }
.mw-import-row[data-checked=true] { background: color-mix(in srgb, var(--dsw-alias-state-business-primary, var(--mw-accent)) 6%, transparent); }
.mw-import-main { display: grid; grid-template-columns: 18px 100px minmax(0,1fr); gap: 12px; align-items: baseline; padding: 14px 0; }
label.mw-import-main { cursor: pointer; }
.mw-import-main input { width: 16px; height: 16px; margin: 0; align-self: start; margin-top: 3px; accent-color: var(--mw-accent); cursor: pointer; }
.mw-import-marker { color: var(--muted); align-self: start; margin-top: 4px; }
.mw-import-time { font-size: 12px; font-variant-numeric: tabular-nums; }
.mw-import-text { display: flex; align-items: baseline; gap: 10px; min-width: 0; white-space: nowrap; }
.mw-import-text strong, .mw-import-meta { overflow: hidden; text-overflow: ellipsis; }
.mw-import-text strong { font-size: 14px; font-weight: 500; }
.mw-import-meta { flex-shrink: 0; max-width: 40%; color: var(--muted); font-size: 12px; }
.mw-import-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: end; }
.mw-import .mw-badge-gray { color: var(--muted); background: var(--surface); }
.mw-import-description { grid-column: 1 / -1; margin: -7px 0 12px 142px; color: var(--muted); font-size: 12px; }
.mw-import-description summary { cursor: pointer; width: fit-content; }
.mw-import-description .mw-wrap { padding: 6px 0; max-height: 190px; overflow: auto; }
.mw-import-footer { flex: none; padding: 12px 28px; background: var(--dsw-alias-bg-base); border-top: 1px solid var(--line); }
.mw-import-review { display: grid; gap: 4px; padding: 10px 0; overflow-wrap: anywhere; }
.mw-import-review + .mw-import-review { border-top: 1px solid var(--line); }
.mw-change-list { background: var(--surface); padding: 12px; border-radius: var(--radius); margin: 8px 0; }
.mw-change-list > div { display: grid; grid-template-columns: 64px 1fr auto 1fr; gap: 8px; padding: 5px 0; }
.mw-change-list del { color: var(--muted); }
@container workbench (width < 825px) {
  .mw-import-scroll { padding: 16px; }
  .mw-import-footer { padding: 10px 16px; }
  .mw-import-search { width: 100%; }
  .mw-import-range { gap: 8px; }
  .mw-import-dates { width: 100%; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); }
  .mw-import-actions { max-width: 170px; gap: 4px; }
  .mw-import-file[data-loaded=true] .mw-import-filename { flex-basis: 100%; }
}
@container workbench (width < 610px) {
  .mw-import .mw-page-head { gap: 4px; align-items: start; }
  .mw-import .mw-page-head .mw-grow { flex: 1 1 150px; }
  .mw-import .mw-btn-sm { padding: 0 6px; }
  .mw-import .mw-input { font-size: 12px; padding-inline: 5px; }
  .mw-import .mw-import-search input { padding-left: 30px; }
  .mw-import-switch { width: 100%; }
  .mw-import-switch button { flex: 1; padding-inline: 4px; }
  .mw-import-row { grid-template-columns: minmax(0,1fr); padding: 10px 6px; gap: 6px; }
  .mw-import-main { grid-template-columns: 18px minmax(0,1fr); padding: 0; gap: 3px 8px; }
  .mw-import-text { grid-column: 2; }
  .mw-import-actions { justify-content: start; max-width: none; margin-left: 26px; }
  .mw-import-description { margin: 0 0 0 26px; }
  .mw-import-footer .mw-grow { display: none; }
  .mw-import-footer .mw-import-inner { display: grid; grid-template-columns: minmax(0,1fr) auto; }
  .mw-import-footer .mw-btn { justify-self: start; }
  .mw-import-footer .mw-btn-primary { justify-self: end; }
  .mw-import-footer [role=status] { overflow-wrap: anywhere; }
  .mw-import-file { padding: 10px 6px; }
  .mw-import-file .mw-row { gap: 4px; }
}
`


/* ---- 19-settings-styles.js ---- */
const MW_SETTINGS_STYLE = MW_IMPORT_STYLE + `
.mw-settings {
  --line: var(--dsw-alias-border-l2);
  --muted: var(--dsw-alias-label-secondary);
  --surface: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --radius: var(--dsw-radius-md,8px);
  flex: 1; padding: 0 28px; scroll-padding-block: 20px 90px;
}
body[data-ds-dark-theme] .mw-settings { color-scheme: dark; }
.mw-pref-layout { max-width: 1040px; margin: 0 auto; display: grid; grid-template-columns: 200px minmax(0,1fr); gap: 40px; align-items: start; }
.mw-pref-nav { position: sticky; top: 0; display: grid; gap: 3px; padding: 28px 0; }
.mw-pref-nav h1 { padding-left: 10px; margin: 0 0 17px; }
.mw-pref-nav button {
  display: flex; align-items: center; gap: 10px; white-space: nowrap; border: none; border-radius: var(--radius);
  padding: 10px 12px; color: var(--muted); background: transparent; text-align: start;
}
.mw-pref-nav button:hover { background: var(--dsw-alias-interactive-bg-hover,var(--surface)); }
.mw-pref-nav button[aria-current] { background: var(--surface); color: var(--dsw-alias-label-primary); font-weight: 500; }
.mw-pref-short { display: none; }
.mw-pref-dot { width: 6px; height: 6px; margin-left: auto; border-radius: 50%; background: var(--mw-accent); }
.mw-pref-body { min-width: 0; overflow-wrap: anywhere; padding-top: 28px; }
.mw-pref-body h2 { margin: 0; font-size: 20px; line-height: 30px; font-weight: 600; }
.mw-pref-body h3 { margin: 0; font-size: 15px; font-weight: 550; }
.mw-pref-body p { margin: 4px 0 0; color: var(--muted); font-size: 13px; line-height: 1.65; }
.mw-pref-body fieldset { border: 0; min-width: 0; margin: 0; padding: 0; }
.mw-pref-group { display: flex; flex-direction: column; gap: 16px; padding: 24px 0; }
.mw-pref-group + .mw-pref-group, .mw-pref-advanced, .mw-pref-footer { border-top: 1px solid var(--line); }
.mw-pref-line { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.mw-pref-line .mw-mono { overflow-wrap: anywhere; }
.mw-pref-line .mw-grow { min-width: 0; flex: 1 1 210px; }
.mw-pref-body .mw-grid2 { gap: 16px; }
.mw-pref-body .mw-field { gap: 7px; min-width: 0; }
.mw-pref-body .mw-field-title { font-size: 13px; color: inherit; font-weight: 500; }
.mw-pref-body :is(.mw-input,.mw-select,.mw-textarea) { min-width: 0; min-height: 38px; padding: 7px 11px; border-radius: var(--radius); }
.mw-pref-body :is(.mw-input,.mw-select,.mw-textarea):not(:focus) { border-color: var(--line); }
.mw-pref-body .mw-select:disabled { color: var(--muted); background: var(--surface); }
.mw-pref-body input[type=number] { max-width: 160px; }
.mw-pref-body input[type=checkbox] { width: 16px; height: 16px; margin: 0; accent-color: var(--mw-accent); }
.mw-pref-body label.mw-pref-line { cursor: pointer; display: grid; grid-template-columns: auto 1fr; }
.mw-pref-body .mw-btn { font-size: 13px; min-height: 34px; padding: 0 13px; border-radius: var(--radius); }
.mw-pref-body .mw-btn:not(.mw-btn-ghost,.mw-btn-primary) { border-color: var(--line); background: transparent; }
.mw-pref-body .mw-btn:not(.mw-btn-primary):hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, var(--surface)); }
.mw-pref-surface { background: var(--surface); border-radius: var(--radius); padding: 16px; gap: 12px; }
.mw-pref-template + .mw-pref-template { border-top: 1px solid var(--line); padding-top: 16px; }
.mw-rewrite-rule { display: grid; gap: 6px; min-width: 0; }
.mw-rewrite-rule strong { font-size: 13px; font-weight: 500; }
.mw-rewrite-rule textarea { width: 100%; line-height: 1.65; resize: vertical; }
.mw-pref-advanced { padding: 18px 0; }
.mw-pref-body summary { cursor: pointer; font-weight: 500; }
.mw-pref-footer { position: sticky; bottom: 0; background: var(--dsw-alias-bg-base); padding: 14px 0; }
.mw-pref-footer .mw-grow { flex-basis: 100px; }
.mw-pref-feedback { display: flex; align-items: baseline; gap: 6px; max-height: 28vh; overflow: auto; }
.mw-pref-feedback svg { align-self: flex-start; margin-top: 3px; }
.mw-pref-feedback[role=alert] { color: var(--dsw-alias-state-error-primary); }
@container workbench (width < 860px) {
  .mw-settings { padding: 0 16px; scroll-padding-top: 70px; }
  .mw-pref-layout { display: block; }
  .mw-pref-nav { display: flex; overflow-x: auto; padding: 10px 0; z-index: 2; background: var(--dsw-alias-bg-base); border-bottom: 1px solid var(--line); }
  .mw-pref-nav h1, .mw-pref-nav button svg { display: none !important; }
  .mw-pref-nav button { padding: 7px 10px; gap: 5px; }
  .mw-pref-body { padding-top: 18px; }
  .mw-pref-group { padding: 18px 0; }
}
@container workbench (width < 580px) {
  .mw-pref-nav { justify-content: space-between; gap: 2px; }
  .mw-pref-nav button { position: relative; flex: 1 0 auto; justify-content: center; padding: 8px 4px; }
  .mw-pref-label { display: none; }
  .mw-pref-short { display: inline; }
  .mw-pref-dot { position: absolute; top: 3px; right: 3px; width: 5px; height: 5px; }
  .mw-pref-body .mw-grid2 { grid-template-columns: minmax(0,1fr); }
  .mw-pref-footer { justify-content: end; }
  .mw-pref-footer .mw-grow { flex-basis: 100%; }
  .mw-pref-footer .mw-grow:empty { display: none; }
  .mw-pref-body .mw-btn { padding: 0 10px; }
}
`


/* ---- 19a-create-styles.js ---- */
const MW_CREATE_STYLE = MW_SETTINGS_STYLE + `
.mw-create-modal {
  --create-border: var(--dsw-alias-border-l2);
  --create-radius: var(--dsw-radius-md, 8px);
  background: var(--dsw-alias-bg-layer-1);
  min-width: 0;
  max-width: calc(100vw - 36px);
  max-height: min(90vh, calc(100dvh - 36px));
  border-radius: var(--dsw-radius-lg, 12px);
}
body[data-ds-dark-theme] .mw-create-modal { color-scheme: dark; }
.mw-create-modal .mw-modal-head { padding: 15px 20px; }
.mw-create-modal .mw-modal-head h2 { font-size: 17px; font-weight: 600; }
.mw-create-modal .mw-modal-body { padding: 20px; }
.mw-create-modal .mw-modal-foot { padding: 12px 20px; }
.mw-create-form { min-width: 0; margin: 0; padding: 0; border: 0; display: grid; gap: 15px; }
.mw-create-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; }
.mw-create-form .mw-field { min-width: 0; gap: 6px; }
.mw-create-form .mw-field-title { font-size: 13px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.mw-create-form :is(.mw-input,.mw-textarea) { min-width: 0; min-height: 36px; padding: 7px 10px; border-radius: var(--create-radius); }
.mw-create-form :is(.mw-input,.mw-textarea):not(:focus) { border-color: var(--create-border); }
.mw-create-form .mw-input[aria-invalid] { border-color: var(--dsw-alias-state-error-primary); }
.mw-create-error { color: var(--dsw-alias-state-error-primary); font-size: 12px; margin-top: -10px; }
.mw-create-submit-error { margin-top: 12px; overflow-wrap: anywhere; }
.mw-create-more { justify-self: start; margin-left: -6px; color: var(--dsw-alias-label-secondary); }
.mw-create-footer, .mw-create-submit { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.mw-create-footer { width: 100%; justify-content: space-between; }
.mw-create-submit { margin-left: auto; justify-content: end; }
.mw-create-footer .mw-btn { min-height: 34px; border-radius: var(--create-radius); }
@media (max-width: 460px) {
  .mw-create-modal .mw-modal-head, .mw-create-modal .mw-modal-body, .mw-create-modal .mw-modal-foot { padding-inline: 13px; }
  .mw-create-footer, .mw-create-submit { gap: 5px; }
  .mw-create-footer .mw-btn { padding-inline: 8px; }
}
`


/* ---- 19b-knowledge-styles.js ---- */
const MW_KNOWLEDGE_STYLE = MW_CREATE_STYLE + `
.mw-kb {
  --kb-line: var(--dsw-alias-border-l1, #dedede);
  --kb-surface: var(--dsw-alias-bg-layer-1, Canvas);
  display: flex; flex-direction: column; min-height: 0; flex: 1;
  background: var(--dsw-alias-bg-base); padding: 18px 24px; gap: 14px; overflow: auto;
}
.mw-kb-head .mw-page-title { margin-right: 4px; }
.mw-kb-search { flex: 1 1 300px; position: relative; }
.mw-kb-search svg { position: absolute; top: 9px; left: 11px; color: var(--dsw-alias-label-secondary); }
.mw-kb-search input { padding: 7px 10px 7px 35px; min-height: 34px; }
.mw-kb-filters :is(select,input[type=date]) { width: auto; min-height: 33px; }
.mw-kb-grid { display: flex; flex: 1; min-height: 230px; overflow: hidden; border: 1px solid var(--kb-line); border-radius: 10px; }
.mw-kb-list, .mw-kb-reader { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.mw-kb-list { flex: none; width: var(--kb-width, clamp(260px, 31%, 400px)); border-right: 1px solid var(--kb-line); }
.mw-kb-grid > .mw-source-divider { --muted: var(--dsw-alias-label-tertiary, #a2a8b1); }
.mw-root:has(.mw-kb-full) > .mw-topbar,
.mw-kb-full :is(.mw-kb-head, .mw-kb-filters, .mw-kb-list, .mw-resizer) { display: none; }
.mw-kb.mw-kb-full { padding: 0; }
.mw-kb-full .mw-kb-grid { border: 0; border-radius: 0; }
.mw-kb-full .mw-kb-paper article { max-width: 960px; }
.mw-kb-reader { flex: 1; background: var(--kb-surface); }
.mw-kb-tools { padding: 7px 14px; border-bottom: 1px solid var(--kb-line); min-height: 44px; flex: none; display: flex; align-items: center; }
.mw-kb-grid .mw-empty { margin: auto; border: none; }
.mw-kb-row { display: block; width: 100%; border: none; text-align: left; padding: 13px 16px; background: transparent;
  border-bottom: 1px solid var(--kb-line); overflow-wrap: anywhere; }
.mw-kb-row:hover { background: var(--dsw-alias-bg-layer-2); }
.mw-kb-row[aria-current=true] { box-shadow: inset 3px 0 var(--mw-accent); background: color-mix(in srgb, var(--mw-accent) 9%, transparent); }
.mw-kb-row strong { display: block; margin: 4px 0; font-size: 14px; }
.mw-kb-row .mw-small { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.mw-kb mark { background: #ffe298; color: #392807; border-radius: 2px; }
.mw-kb mark.mw-kb-hit { background: #ff983e; color: #1f1001; }
.mw-kb-paper { flex: 1; padding: 24px clamp(16px, 4%, 52px) 60px; overflow-wrap: anywhere; }
.mw-kb-paper article { max-width: 780px; margin: auto; }
.mw-kb-paper h2 { font-size: 19px; margin: 0 0 5px; }
.mw-kb-text { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 15px; line-height: 1.95; margin: 18px 0; }
.mw-kb-form { display: grid; grid-template-columns: minmax(0,1fr); gap: 14px; }
.mw-kb-preview { max-height: 46vh; margin-top: 10px; }
.mw-kb-import-row { display: grid; grid-template-columns: minmax(0,1fr) minmax(80px, 24%) 100px;
  gap: 10px; padding: 9px 4px; align-items: start; border-top: 1px solid var(--kb-line); overflow-wrap: anywhere; }
.mw-kb-import-row summary { cursor: pointer; line-height: 2; }
.mw-kb-import-row .mw-kb-text { margin: 8px 0; font-size: 13px; }
@container workbench (width < 720px) {
  .mw-kb { padding: 10px; gap: 8px; }
  .mw-kb-list { width: 100%; border: none; }
  .mw-kb-grid:has(.mw-empty) .mw-kb-list { display: none; }
  .mw-kb-import-row { grid-template-columns: 1fr 96px; }
  .mw-kb-import-row details { grid-column: 1/-1; }
}
`


/* ---- 19c-history-styles.js ---- */
const MW_STYLE = MW_KNOWLEDGE_STYLE + `
.mw-record-body:has(> .mw-lookup) { display: flex; }
.mw-record-body:has(> .mw-lookup) > .mw-center { flex: 1; }
.mw-detail .mw-selection-bar { max-width: calc(100% - 8px); flex-wrap: wrap; }
.mw-annbtn.mw-lookup-trigger { display: inline-flex; align-items: center; gap: 4px; color: var(--mw-accent); border-left: 1px solid var(--dsw-alias-border-l1); }
.mw-kb-grid { position: relative; }
.mw-kb-grid:has(> .mw-lookup) > :is(.mw-kb-list,.mw-source-divider) { display: none; }
.mw-kb-tools .mw-toolbtn { display: inline-flex; align-items: center; gap: 4px; background: transparent; border: 0; }
.mw-kb-tools .mw-toolbtn:not(:disabled) { color: var(--mw-accent); }
.mw-lookup {
  --edge: var(--dsw-alias-border-l1, #ddd);
  position: relative; flex: none; display: flex; flex-direction: column; min-height: 0;
  border-left: 1px solid var(--edge); background: var(--dsw-alias-bg-layer-1, Canvas);
  color: var(--dsw-alias-label-primary, CanvasText); overflow-wrap: anywhere;
}
.mw-lookup.mw-lookup-drawer { position: absolute; inset: 0 0 0 auto; z-index: 85; box-shadow: -8px 0 24px #0002; }
.mw-lookup-edge { position: absolute; cursor: col-resize; touch-action: none; inset: 0 auto 0 -4px; width: 8px; z-index: 1; }
.mw-lookup-edge::after { content: ''; position: absolute; top: calc(50% - 20px); left: 2px; width: 4px; height: 40px; border-radius: 2px; background: var(--dsw-alias-label-tertiary,#bbb); }
.mw-lookup-edge:hover::after, .mw-lookup-edge:focus-visible::after { background: var(--mw-accent); }
.mw-lookup-head { padding: 11px 16px 12px; }
.mw-lookup-head strong { font-size: 15px; }
.mw-lookup-head form { margin-top: 10px; }
.mw-lookup-head input { flex: 1; min-width: 0; }
.mw-lookup-strip { flex-wrap: wrap; padding: 7px 16px; border-block: 1px solid var(--edge); }
.mw-lookup-strip .mw-select { width: auto; font-size: 12px; min-height: 26px; padding: 3px 6px; }
.mw-lookup-results:not([hidden]) { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.mw-lookup .mw-scroll { flex: 1; overscroll-behavior: contain; }
.mw-lookup-group { padding: 14px 16px 9px; border-bottom: 1px solid var(--edge); }
.mw-lookup-title { display: block; background: transparent; padding: 4px 0 8px; border: 0; width: 100%; text-align: left; font-weight: 600; font-size: 14px; overflow-wrap: anywhere; }
.mw-lookup-title:hover { color: var(--mw-accent); }
.mw-lookup-excerpt { margin: 3px 0 8px; padding: 9px 11px 5px; border-radius: 6px; background: var(--dsw-alias-bg-layer-2, #8881); }
.mw-lookup-excerpt .mw-row { margin-top: 4px; flex-wrap: wrap; gap: 4px; }
.mw-lookup-body { white-space: pre-wrap; line-height: 1.8; user-select: text; }
.mw-lookup article { padding: 20px 18px 48px; font-size: 14px; }
.mw-lookup h3 { margin: 5px 0 18px; }
.mw-lookup mark { color: #392807; background: #ffe298; border-radius: 2px; }
.mw-lookup mark.mw-kb-hit { color: #1f1001; background: #ff983e; }
.mw-lookup .mw-empty { margin: auto; padding: 20px; }
`


/* ---- 20-ui.js ---- */
const ICON_PATHS = {
  book: ['M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14'],
  pin: ['M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z', 'M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
  undo: ['M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2'],
  redo: ['m15 5 5 5-5 5M20 10H10a6 6 0 0 0-6 6v2'],
  ordered: ['M10 6h10M10 12h10M10 18h10M4 5l1-1v4M4 12q2-2 2 0l-2 2h2M4 17h2l-1 1q2 2-1 2'],
  indent: ['M4 5h16M11 10h9M11 14h9M4 19h16M4 10l3 2-3 2'],
  outdent: ['M4 5h16M11 10h9M11 14h9M4 19h16M7 10l-3 2 3 2'],
  marker: ['m6 14 10-11 5 5-11 10-4-4ZM7 16l-3 3h5M13 20h8'],
  clear: ['M4 5h14M11 5 7 19M14 14l6 6M20 14l-6 6'],
  expand: ['M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'],
  shrink: ['M4 9h5V4M15 4v5h5M20 15h-5v5M9 20v-5H4'],
  panel: ['M3 5h18v14H3zM14 5v14'],
  chevronUp: ['m5 15 7-7 7 7'],

  home: ['M3.5 10.5 12 3.5l8.5 7', 'M5.5 9.2v10.3h13V9.2', 'M9.5 19.5v-5.8h5v5.8'],
  calendar: ['M4 6.4h16v14H4z', 'M4 10.2h16', 'M8 3.8v4.6M16 3.8v4.6', 'M8 14h2M14 14h2M8 17h2'],
  list: ['M8 6.5h12M8 12h12M8 17.5h12', 'M4 6.5h.01M4 12h.01M4 17.5h.01'],
  followup: ['M5 4.5h14v16H5z', 'M8.5 9h7M8.5 12.5h7M8.5 16h4', 'm8 3 1.5 2.2h5L16 3'],
  settings: ['M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z', 'M19.1 13.2a7.7 7.7 0 0 0 0-2.4l2-1.5-2-3.4-2.3.9a7.6 7.6 0 0 0-2.1-1.2L14.3 3h-4l-.4 2.6a7.6 7.6 0 0 0-2.1 1.2l-2.3-.9-2 3.4 2 1.5a7.7 7.7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7.6 7.6 0 0 0 2.1 1.2l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 2.1-1.2l2.3.9 2-3.4-2-1.5Z'],
  import: ['M12 3.8v10', 'm8.2 10.3 3.8 3.8 3.8-3.8', 'M4.2 15.5v4.2h15.6v-4.2'],
  plus: ['M12 5v14M5 12h14'],
  search: ['M10.7 17.2a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z', 'm15.5 15.5 4.2 4.2'],
  back: ['m14.5 5-7 7 7 7'],
  chevronRight: ['m9.5 5 7 7-7 7'],
  chevronLeft: ['m14.5 5-7 7 7 7'],
  chevronDown: ['m5 9 7 7 7-7'],
  close: ['M5.5 5.5l13 13M18.5 5.5l-13 13'],
  copy: ['M8 8h11v12H8z', 'M5 16V4h11'],
  trash: ['M5 7h14M9 7V4.5h6V7M7 7l1 13h8l1-13', 'M10 11v5.5M14 11v5.5'],
  archive: ['M4 5h16v4H4z', 'M6 9v10h12V9', 'M9.5 13h5'],
  download: ['M12 4v10', 'm8.2 10.3 3.8 3.8 3.8-3.8', 'M5 19.5h14'],
  upload: ['M12 19.5v-10', 'm8.2 13.2 3.8-3.8 3.8 3.8', 'M5 4.5h14'],
  check: ['m5 12.2 4.5 4.5L19 7'],
  warning: ['M12 3.5 22 20H2z', 'M12 9v5M12 17h.01'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3 2'],
  folder: ['M3.5 6.5h6l2 2h9v10h-17z'],
  sparkles: ['m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z', 'M19 15.5l.9 2.1 2.1.9-2.1.9L19 21.5l-.9-2.1-2.1-.9 2.1-.9.9-2.1Z', 'M5.5 15.3l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7.7-1.7Z'],
  save: ['M4.5 4.5h12l3 3v12h-15z', 'M8 4.5v5h7v-5M8 19.5v-6h8v6'],
  edit: ['M4 20h4l11.5-11.5a2.1 2.1 0 0 0-3-3L5 17v3Z', 'm13.5 6.5 3 3'],
  refresh: ['M20 7.5V3.8h-3.7', 'M20 7.5A8.5 8.5 0 1 0 20.5 14', 'M4 16.5v3.7h3.7'],
  filter: ['M4 5h16l-6.2 7.3v5.2l-3.6 1.7v-6.9z'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 10.5v5.5M12 7.5h.01'],
  eyeOff: ['M3 3l18 18', 'M9 6.4A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6s-1 1.8-3 3.4M15 17.6A10 10 0 0 1 12 18c-6 0-9.5-6-9.5-6s1-1.8 3-3.4', 'M10 10a2.8 2.8 0 0 0 4 4'],
  eye: ['M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z', 'M12 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z'],
  more: ['M4 12h.01M12 12h.01M20 12h.01'],
}

function Icon({ name, size = 15, style = undefined }) {
  const paths = ICON_PATHS[name] || ICON_PATHS.info
  return h('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
    style: { flex: '0 0 auto', display: 'block', ...(style || {}) },
  }, paths.map((d, i) => h('path', { key: i, d })))
}

function RegenerateMinutesIcon() {
  const gradientId = 'mw-regenerate-' + React.useId()
  return h('svg', {
    width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true,
    style: { flex: '0 0 auto', display: 'block' },
  },
    h('defs', null, h('linearGradient', { id: gradientId, x2: '100%', y2: '100%' },
      h('stop', { offset: '0%', stopColor: '#0088ce' }),
      h('stop', { offset: '100%', stopColor: '#9462f5' }))),
    h('path', {
      d: 'M20 9a8 8 0 1 0 .2 5M20 4v5h-5',
      stroke: 'url(#' + gradientId + ')', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round',
    }),
    h('path', { d: 'M12 7.5l1.3 3.2 3.2 1.3-3.2 1.3-1.3 3.2-1.3-3.2L7.5 12l3.2-1.3Z',
      fill: 'url(#' + gradientId + ')' }))
}

function Button({ children, onClick, tone = '', size = '', disabled = false, title, type = 'button', style, className, busy = false, form }) {
  return Btn({
    type, form, onClick, disabled: disabled || busy, title,
    className: `mw-btn ${tone ? `mw-btn-${tone}` : ''} ${size ? `mw-btn-${size}` : ''} ${className || ''}`.trim(),
    style,
  }, busy ? D({ className: 'mw-spinner' }) : null, children)
}

function IconButton({ icon, label, onClick, disabled = false, title, size = 15, style = undefined }) {
  return Btn({ type: 'button', className: 'mw-iconbtn', 'aria-label': label || title, title: title || label, onClick, disabled, style },
    h(Icon, { name: icon, size }))
}

function Badge({ tone = 'gray', children, title }) {
  return Span({ className: `mw-badge mw-badge-${tone}`, title }, children)
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status || '未设置', tone: 'gray' }
  return h(Badge, { tone: meta.tone }, meta.label)
}

function Field({ label, hint, children, style, className }) {
  return Lbl({ className: `mw-field ${className || ''}`, style }, [
    h('span', { key: 'l', className: 'mw-field-title' }, label),
    children,
    hint ? h('span', { key: 'h', className: 'mw-xs mw-muted' }, hint) : null,
  ])
}

function EmptyState({ title, children, action = null }) {
  return D({ className: 'mw-empty' }, h('strong', null, title), children || null, action ? D({ style: { marginTop: 10 } }, action) : null)
}

function Notice({ tone = 'info', children, style }) {
  return D({ className: `mw-notice ${tone === 'info' ? '' : tone}`, style }, children)
}

function Spinner() { return D({ className: 'mw-spinner', 'aria-label': '处理中' }) }

function Modal({ title, onClose, children, footer, width = 680, className = '', initialFocus }) {
  const dialog = useRef(null)
  const opener = useRef(document.activeElement)
  useLayoutEffect(() => {
    if (initialFocus?.current) initialFocus.current.focus()
    else if (!dialog.current.contains(document.activeElement)) dialog.current.focus()
    return () => opener.current?.focus?.({ preventScroll: true })
  }, [])
  function handleKey(event) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose?.()
    }
    if (event.key !== 'Tab') return
    const controls = [...dialog.current.querySelectorAll('button, input, textarea, select, a[href], [tabindex]')]
      .filter(el => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length)
    const first = controls[0], last = controls.at(-1)
    if (!first || event.target === dialog.current || event.target === (event.shiftKey ? first : last)) {
      event.preventDefault()
      ;(event.shiftKey ? last : first)?.focus()
    }
  }
  return D({ className: 'mw-modal-backdrop', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget) onClose?.() } },
    D({ ref: dialog, tabIndex: -1, onKeyDown: handleKey, className: `mw-modal ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title, style: { width } }, [
      D({ key: 'head', className: 'mw-modal-head' }, [
        h('h2', { key: 't' }, typeof title === 'function' ? title() : title),
        h('button', { key: 'x', type: 'button', className: 'mw-iconbtn', 'aria-label': '关闭', disabled: !onClose, onClick: onClose }, h(Icon, { name: 'close' })),
      ]),
      D({ key: 'body', className: 'mw-modal-body' }, children),
      footer ? D({ key: 'foot', className: 'mw-modal-foot' }, footer) : null,
    ]))
}

function Tabs({ value, onChange, items, className = '', style = undefined }) {
  const strip = useRef(null)
  useLayoutEffect(() => {
    const el = strip.current
    const selected = el.querySelector('.mw-active')
    if (!selected || el.scrollWidth <= el.clientWidth) return
    const bounds = el.getBoundingClientRect()
    const tab = selected.getBoundingClientRect()
    if (tab.left < bounds.left) el.scrollLeft += tab.left - bounds.left
    if (tab.right > bounds.right) el.scrollLeft += tab.right - bounds.right
  }, [value])
  return D({ ref: strip, className: `mw-tabstrip ${className}`, style }, items.filter(Boolean).map(item =>
    Btn({ key: item.id, type: 'button', 'aria-pressed': value === item.id, className: `mw-tab ${value === item.id ? 'mw-active' : ''}`, onClick: () => onChange(item.id) },
      item.label, item.badge !== undefined && item.badge !== null ? h('span', { className: 'mw-xs mw-muted', style: { marginLeft: 4 } }, item.badge) : null)))
}

function SidebarPanelIcon({ size = 18 }) {
  return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true, style: { display: 'block' } }, [
    h('rect', { key: 'r', x: 3.5, y: 4.8, width: 17, height: 16, rx: 3, stroke: 'currentColor', strokeWidth: 1.55 }),
    h('path', { key: 'a', d: 'M3.5 9.2h17', stroke: 'currentColor', strokeWidth: 1.55 }),
    h('path', { key: 'b', d: 'M8 3.5v4M16 3.5v4', stroke: 'currentColor', strokeWidth: 1.55, strokeLinecap: 'round' }),
    h('path', { key: 'c', d: 'M7.8 13h3M7.8 16.5h5.8', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
    h('circle', { key: 'd', cx: 16.3, cy: 15.6, r: 3.1, stroke: 'currentColor', strokeWidth: 1.5 }),
    h('path', { key: 'e', d: 'm14.9 15.7 1 1 1.7-1.9', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }),
  ])
}

function Toast({ value, onClose }) {
  useEffect(() => {
    if (!value) return
    const timer = setTimeout(() => onClose && onClose(), value.duration || 4800)
    return () => clearTimeout(timer)
  }, [value, onClose])
  if (!value) return null
  return D({ className: `mw-toast ${value.tone === 'error' ? 'error' : ''}`, role: 'status' }, [
    D({ key: 'm' }, value.message),
  ])
}

function useConfirmState() {
  const [request, setRequest] = useState(null)
  const ask = useCallback((message, options = {}) => {
    return new Promise(resolve => setRequest({ message, ...options, resolve }))
  }, [])
  const dialog = request ? h(Modal, {
    title: request.title || '请确认', width: 500, onClose: () => { request.resolve(false); setRequest(null) },
    footer: [
      h(Button, { key: 'c', onClick: () => { request.resolve(false); setRequest(null) } }, request.cancelLabel || '取消'),
      h(Button, { key: 'o', tone: request.danger ? 'danger' : 'primary', onClick: () => { request.resolve(true); setRequest(null) } }, request.confirmLabel || '确认'),
    ],
  }, h('div', { className: 'mw-wrap' }, request.message), request.detail ? h('div', { className: 'mw-muted mw-small', style: { marginTop: 8 } }, request.detail) : null) : null
  return { ask, dialog }
}

function ToolMenu({ label, trigger, children }) {
  const root = useRef(null)
  const [open, setOpen] = useState(false)
  useLayoutEffect(() => {
    if (!open) return
    const menu = root.current.lastElementChild
    const bounds = root.current.closest('.mw-draft-scroll, .mw-root').getBoundingClientRect()
    const trigger = root.current.getBoundingClientRect()
    const below = bounds.bottom - trigger.bottom
    const above = trigger.top - bounds.top
    const flip = below < menu.offsetHeight + 6 && above > below
    menu.style.top = flip ? 'auto' : ''
    menu.style.bottom = flip ? 'calc(100% + 4px)' : ''
    menu.style.maxHeight = Math.max(40, (flip ? above : below) - 8) + 'px'
  }, [open])
  useEffect(() => {
    if (!open) return
    const dismiss = e => { if (!root.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])
  return D({ ref: root, className: 'mw-tool-menu', onMouseDown: e => e.preventDefault(),
    onKeyDown: e => {
      if (open && e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
        root.current.firstElementChild.focus({preventScroll:true})
      }
    } },
    Btn({ type: 'button', className: 'mw-toolbtn', title: label, 'aria-label': label,
      'aria-expanded': open, onClick: () => setOpen(!open) }, trigger),
    D({ className: 'mw-tool-options', hidden: !open, style: {right:0},
      onClick: e => { if (e.target.closest('button')) setOpen(false) } }, children))
}


/* ---- 30-meeting-editors.js ---- */
function meetingParticipantLines(meeting) {
  const text = String(meeting?.participantText || '').trim()
  return text ? text.split(/\r?\n/).map(line => line.trim()).filter(Boolean) : []
}

function MaterialsEditor({ meeting, updateMeeting }) {
  const list = meeting.materials || []
  function add() { updateMeeting(m => ({ ...m, materials: [...(m.materials || []), { id: uid('material'), name: '会议资料', path: '', size: null, addedAt: nowIso() }] })) }
  function update(id, patch) { updateMeeting(m => ({ ...m, materials: m.materials.map(x => x.id === id ? { ...x, ...patch } : x) })) }
  return D({ className: 'mw-section' }, [
    D({ key: 'h', className: 'mw-section-title' }, ['会议资料', h('button', { key: 'a', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', onClick: add }, '+ 关联资料路径')]),
    list.length ? D({ key: 'l', className: 'mw-panel mw-list' }, list.map(item => D({ key: item.id, className: 'mw-list-row' }, [
      h('input', { key: 'n', className: 'mw-input', style: { width: '32%' }, value: item.name, placeholder: '资料名称', onChange: e => update(item.id, { name: e.target.value }) }),
      h('input', { key: 'p', className: 'mw-input mw-grow', value: item.path || '', placeholder: '本机或共享盘路径（可留空）', onChange: e => update(item.id, { path: e.target.value }) }),
      h(IconButton, { key: 'x', icon: 'trash', title: '移除资料关联', onClick: () => updateMeeting(m => ({ ...m, materials: m.materials.filter(x => x.id !== item.id) })) }),
    ]))) : h('div', { key: 'e', className: 'mw-empty-inline' }, '暂无会议资料关联。这里保存资料名称和本机路径引用，不会自动上传文件到云端。'),
  ])
}

function MeetingInfoForm({ meeting, updateMeeting, summaries, notify }) {
  const locations = [...new Set(summaries.map(s => s.location).filter(Boolean))]
  const field = (key, value) => updateMeeting(m => ({ ...m, [key]: value }))
  return D({ className: 'mw-info-form' }, [
    D({ key: 'title', className: 'mw-field' }, [
      h('span', { key: 'l', className: 'mw-field-title' }, '会议名称'),
      h('input', { key: 'i', className: 'mw-input', style: { fontSize: 17, fontWeight: 600, minHeight: 36 }, value: meeting.title || '', placeholder: '请输入会议名称', 'data-position': 'title', onChange: e => field('title', e.target.value) }),
    ]),
    D({ key: 'time', className: 'mw-grid4', style: { marginTop: 10 } }, [
      h(Field, { key: 'd', label: '会议日期' }, h('input', { className: 'mw-input', type: 'date', value: meeting.date || '', onChange: e => field('date', e.target.value) })),
      h(Field, { key: 's', label: '开始时间' }, h('input', { className: 'mw-input', type: 'time', value: meeting.startTime || '', onChange: e => field('startTime', e.target.value) })),
      h(Field, { key: 'e', label: '结束时间' }, h('input', { className: 'mw-input', type: 'time', value: meeting.endTime || '', onChange: e => field('endTime', e.target.value) })),
      h(Field, { key: 'l', label: '会议地点' }, [h('input', { key: 'i', className: 'mw-input', list: 'mw-location-list', value: meeting.location || '', placeholder: '例如：一号会议室', 'data-position': 'location', onChange: e => field('location', e.target.value) }), h('datalist', { key: 'd', id: 'mw-location-list' }, locations.map(x => h('option', { key: x, value: x })))]),
    ]),
    D({ key: 'status', style: { maxWidth: 260, marginTop: 10 } }, [
      h(Field, { key: 'st', label: '会议状态', hint: '状态仅用于辨识整理进度，可手动调整。' }, h('select', { className: 'mw-select', value: meeting.status || 'upcoming', onChange: e => field('status', e.target.value) }, STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label)))),
    ]),
    h(Field, { key: 'theme', label: '会议主题', style: { marginTop: 10 } }, h('textarea', { className: 'mw-textarea', rows: 2, value: meeting.theme || '', placeholder: '可多行输入会议主题 / 议题背景', 'data-position': 'theme', onChange: e => field('theme', e.target.value) })),
    h(Field, { key: 'participants', label: '参会人员（直接输入文本）', hint: '每行一组，按需填写，例如：组长、XXX、XXX / 项目组：XXX、XXX。正式纪要和 AI 整理直接使用这段文本。', style: { marginTop: 14 } }, h('textarea', {
      className: 'mw-textarea', rows: 5, value: meeting.participantText || '',
      placeholder: '组长、XXX、XXX\n项目组：XXX、XXX\n运营组：XXX',
      'data-position': 'participantText', onChange: e => field('participantText', e.target.value),
    })),
    h('div', { key: 'mat' }, h(MaterialsEditor, { meeting, updateMeeting })),
    h(Field, { key: 'remarks', label: '备注（仅内部使用）', hint: '备注只用于你自己，不会发送给 AI，也不会进入正式纪要或 Word。', style: { marginTop: 14 } }, h('textarea', { className: 'mw-textarea', rows: 2, value: meeting.remarks || '', 'data-position': 'remarks', onChange: e => field('remarks', e.target.value) })),
  ])
}

function CreateMeetingModal({ onClose, onCreate, initial = {}, quick = false }) {
  const [title, setTitle] = useState(initial.title || '')
  const [date, setDate] = useState(initial.date || localDateStr())
  const [startTime, setStartTime] = useState(initial.startTime || '')
  const [endTime, setEndTime] = useState(initial.endTime || '')
  const [location, setLocation] = useState(initial.location || '')
  const [theme, setTheme] = useState(initial.theme || '')
  const [savingMode, setSavingMode] = useState('')
  const [more, setMore] = useState(!!initial.theme)
  const [error, setError] = useState('')
  const [titleError, setTitleError] = useState(false)
  const titleInput = useRef(null)
  const submitting = useRef(false)
  const formId = 'mw-create-meeting-form'
  const busy = !!savingMode
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ + Enter' : 'Ctrl + Enter'

  async function submit(mode) {
    if (submitting.current) return
    if (!title.trim()) {
      setTitleError(true)
      titleInput.current?.focus()
      return
    }
    setError('')
    submitting.current = true
    setSavingMode(mode)
    try {
      await onCreate({
        title: title.trim(), date, startTime, endTime, location: location.trim(), theme,
        remarks: initial.remarks || '', status: 'upcoming', source: initial.source || null,
        participantText: initial.participantText || '', materials: initial.materials || [],
      }, mode)
      onClose?.()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      submitting.current = false
      setSavingMode('')
    }
  }

  return h(Modal, {
    title: quick ? '快速记录' : '新建会议',
    onClose: busy ? undefined : onClose,
    width: quick ? 430 : 560,
    className: 'mw-create-modal',
    initialFocus: titleInput,
    footer: D({ className: 'mw-create-footer' },
      h(Button, { disabled: busy, tone: 'ghost', onClick: onClose }, '取消'),
      D({ className: 'mw-create-submit' },
        !quick && h(Button, { disabled: busy, busy: savingMode === 'record', onClick: () => submit('record'), title: shortcut },
          savingMode === 'record' ? '正在创建…' : '创建并记录'),
        h(Button, { tone: 'primary', type: 'submit', form: formId, disabled: busy, busy: savingMode === (quick ? 'record' : 'info') },
          savingMode === (quick ? 'record' : 'info') ? '正在创建…' : quick ? '开始记录' : '创建会议'))),
  }, h('form', { id: formId, onSubmit: event => { event.preventDefault(); void submit(quick ? 'record' : 'info') },
    onKeyDown: event => {
      if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.repeat || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      void submit('record')
    } },
    h('fieldset', { disabled: busy, className: 'mw-create-form' },
      h(Field, { label: '会议名称' },
        Inp({ ref: titleInput, className: 'mw-input', value: title, placeholder: '例如：项目评审会',
          'aria-required': true, 'aria-invalid': titleError || undefined, 'aria-describedby': titleError ? 'mw-create-title-error' : undefined,
          onChange: event => { setTitle(event.target.value); setTitleError(false); setError('') },
          onKeyDown: event => { if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.repeat)) event.preventDefault() },
        })),
      titleError && D({ id: 'mw-create-title-error', role: 'alert', className: 'mw-create-error' }, '请输入会议名称'),
      quick ? Span({ className: 'mw-small mw-muted' }, '按 Enter 开始记录，其他信息可稍后补充。') :
        h(React.Fragment, null,
          D({ className: 'mw-create-grid' },
            h(Field, { label: '会议日期' }, Inp({ className: 'mw-input', type: 'date', value: date, onChange: e => setDate(e.target.value) })),
            h(Field, { label: '会议地点' }, Inp({ className: 'mw-input', value: location, placeholder: '会议室或线上链接', onChange: e => setLocation(e.target.value) })),
            h(Field, { label: '开始时间' }, Inp({ className: 'mw-input', type: 'time', value: startTime, onChange: e => setStartTime(e.target.value) })),
            h(Field, { label: '结束时间' }, Inp({ className: 'mw-input', type: 'time', value: endTime, onChange: e => setEndTime(e.target.value) }))),
          Btn({ type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm mw-create-more', 'aria-expanded': more,
            'aria-controls': 'mw-create-topic', onClick: () => setMore(value => !value) },
            h(Icon, { name: more ? 'chevronUp' : 'chevronDown', size: 14 }), '会议主题'),
          D({ id: 'mw-create-topic', hidden: !more },
            h(Field, { label: '会议主题' }, h('textarea', { className: 'mw-textarea', rows: 3, value: theme,
              placeholder: '填写会议议题或背景（选填）', onChange: e => setTheme(e.target.value) }))))),
    error && D({ role: 'alert', className: 'mw-notice error mw-create-submit-error' }, error)))
}


/* ---- 32-integrity.js ---- */
// Match Range.toString() offsets, excluding layout-induced line breaks.
function reanchorMarks(list, before, after) {
  if (!list.length || before === after) return list
  let left = 0, end = before.length, tail = after.length
  while (left < end && before[left] === after[left]) left++
  while (end > left && tail > left && before[end-1] === after[tail-1]) { end--; tail-- }
  return list.map(a => {
    if (a.orphaned) return a
    const start = a.start, stop = start + a.quote.length
    if (before.slice(start, stop) !== a.quote) return { ...a, orphaned:true }
    if (stop <= left) return a
    const delta = tail - end
    if (start >= end) return { ...a, start:start + delta, end:stop + delta }
    if (left < start || end > stop || (left === start && end === stop))
      return { ...a, orphaned:true }
    const quote = after.slice(start, stop + delta)
    return quote.trim() ? { ...a, quote, end:stop + delta } : { ...a, orphaned:true }
  })
}
function sourceStamp(m) {
  const text = JSON.stringify([m.title,m.date,m.startTime,m.endTime,m.location,m.theme,
    m.participantText.trim(),m.record.plainText,m.annotations.map(a=>[a.type,a.quote]),
    m.actionItems.map(a=>ACTION_FIELD_KEYS.map(k=>a[k]))])
  let n = 0
  for (let i=0;i<text.length;i++) n=(Math.imul(n,31)+text.charCodeAt(i))|0
  return text.length + '-' + n
}
function archiveFields(m, workspace) {
  return {data:cloneMinutesData(m.minutes.data), actions:cloneMinutesData(m.actionItems),
    templateId:workspace.settings.templateId}
}


/* ---- 33-reading.js ---- */
// View preferences stay on this device. Never store meeting text or search terms here.
function readViewSetting(key, fallback) {
  try { return JSON.parse(localStorage.getItem('mw.view.' + key)) ?? fallback }
  catch { return fallback }
}

function writeViewSetting(key, value) {
  try { localStorage.setItem('mw.view.' + key, JSON.stringify(value)) } catch {}
}

// MeetingDetail is keyed by meeting ID, so settings are loaded once on each visit.
function useViewSetting(key, fallback) {
  const [value, setValue] = useState(() => readViewSetting(key, typeof fallback === 'function' ? fallback() : fallback))
  useLayoutEffect(() => { writeViewSetting(key, value) }, [key, value])
  return [value, setValue]
}

function ViewZoom({ label, value, onChange }) {
  function button(text, title, next) {
    return Btn({ type: 'button', className: 'mw-toolbtn', title, 'aria-label': label + title,
      disabled: next < 60 || next > 200, onMouseDown: e => e.preventDefault(),
      onClick: () => onChange(next) }, text)
  }
  return Span({ className: 'mw-zoom', role: 'group', 'aria-label': label + '缩放' },
    button('−', '缩小', value - 10), button(value + '%', '恢复 100%', 100), button('+', '放大', value + 10))
}

function useReadingPosition(key, ref, enabled = true) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!enabled || !el) return
    const saved = readViewSetting(key, 0)
    // The host measures its pane after mounting, which can reflow a long document.
    el.scrollTop = saved
    const frame = el.scrollTop < saved - 1 ? requestAnimationFrame(() => { el.scrollTop = saved }) : 0
    let timer, last = saved
    function save() {
      clearTimeout(timer)
      writeViewSetting(key, last)
    }
    function schedule() {
      clearTimeout(timer)
      if (el.getClientRects().length) last = el.scrollTop
      timer = setTimeout(save, 150)
    }
    el.addEventListener('scroll', schedule)
    window.addEventListener('pagehide', save)
    return () => {
      cancelAnimationFrame(frame)
      save()
      el.removeEventListener('scroll', schedule)
      window.removeEventListener('pagehide', save)
    }
  }, [key, ref, enabled])
}

// A DOM path distinguishes empty paragraphs and line breaks with identical text offsets.
function useEditorCaret(key, ref) {
  useLayoutEffect(() => {
    const root = ref.current
    const saved = readViewSetting(key, null)
    if (Array.isArray(saved?.path) && saved.length === root.textContent.length) {
      let node = root
      for (const index of saved.path) node = node?.childNodes[index]
      let offset = saved.offset
      const valid = node && Number.isInteger(offset) && offset >= 0 &&
        offset <= (node.nodeType === 3 ? node.length : node.childNodes.length)
      // Saving and reopening can merge adjacent text nodes or normalize bold runs.
      if (!valid || (saved.textOffset != null && caretOffset(root, node, offset) !== saved.textOffset)) {
        const range = Number.isInteger(saved.textOffset) && textOffsetRange(root, saved.textOffset, saved.textOffset)
        node = range?.startContainer
        offset = range?.startOffset
      }
      if (node) {
        root.focus({ preventScroll: true })
        window.getSelection().collapse(node, offset)
      }
    }
    function caretOffset(el, node, offset) {
      const range = document.createRange()
      range.selectNodeContents(el)
      range.setEnd(node, offset)
      return range.toString().length
    }
    let timer
    function remember() {
      const sel = window.getSelection()
      let node = sel?.focusNode
      if (!node || !root.contains(node)) return
      const path = []
      while (node !== root) {
        path.unshift(Array.prototype.indexOf.call(node.parentNode.childNodes, node))
        node = node.parentNode
      }
      writeViewSetting(key, { path, offset: sel.focusOffset, length: root.textContent.length,
        textOffset: caretOffset(root, sel.focusNode, sel.focusOffset) })
    }
    function schedule() {
      clearTimeout(timer)
      timer = setTimeout(remember, 150)
    }
    document.addEventListener('selectionchange', schedule)
    root.addEventListener('focusout', remember)
    window.addEventListener('pagehide', remember)
    return () => {
      clearTimeout(timer)
      remember()
      document.removeEventListener('selectionchange', schedule)
      root.removeEventListener('focusout', remember)
      window.removeEventListener('pagehide', remember)
    }
  }, [key, ref])
}

// Stable keys keep the caret attached to the same item even after reordering.
function useFieldPosition(key, ref, ready = true) {
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || !ready) return
    const saved = readViewSetting(key, null)
    if (saved?.field) {
      const input = [...root.querySelectorAll('[data-position]')].find(el => el.dataset.position === saved.field)
      if (input?.getClientRects().length && input.value.length === saved.length) {
        input.focus({ preventScroll: true })
        input.setSelectionRange(saved.start, saved.end, saved.direction)
        input.scrollTop = saved.scroll
      }
    }
    function remember(input) {
      if (!input?.dataset?.position || !root.contains(input)) return
      writeViewSetting(key, { field: input.dataset.position, length: input.value.length,
        start: input.selectionStart, end: input.selectionEnd, direction: input.selectionDirection, scroll: input.scrollTop })
    }
    function save() { remember(document.activeElement) }
    function blur(event) { remember(event.target) }
    function focus(event) {
      if (event.target.isContentEditable) writeViewSetting(key, null)
    }
    root.addEventListener('focusout', blur)
    root.addEventListener('focusin', focus)
    window.addEventListener('pagehide', save)
    return () => {
      save()
      root.removeEventListener('focusout', blur)
      root.removeEventListener('focusin', focus)
      window.removeEventListener('pagehide', save)
    }
  }, [key, ref, ready])
}


/* ---- 35-items.js ---- */
function actionMissing(a) {
  return ACTION_FIELD_KEYS.filter(k => !String(a[k] || '').trim()).map(k => ACTION_FIELD_LABELS[k])
}

// Only offer to unlink quotes absent from the current text. Repeated or
// still-present quotes must keep their privacy protection.
function missingPersonalMarks(meeting) {
  const compact = text => String(text || '').replace(/\s/g, '')
  const plain = compact(meeting.record.plainText)
  if (!plain) return []
  const fields = meeting.actionItems.flatMap(a => [a.desc, a.plan, a.sourceQuote]).map(compact)
  return meeting.annotations.filter(a => {
    const quote = compact(a.quote)
    return ['followup','private'].includes(a.type) && quote && !plain.includes(quote)
      && !fields.some(field => field.includes(quote))
  })
}

function unlinkMissingMarks(meeting, marks) {
  const missing = missingPersonalMarks(meeting)
  const ids = new Set(marks.filter(a => missing.some(b => b.id === a.id && b.quote === a.quote)).map(a => a.id))
  if (!ids.size) return meeting
  return { ...meeting, annotations: meeting.annotations.filter(a => !ids.has(a.id)),
    followUps: meeting.followUps.map(f => {
      if (!ids.has(f.sourceAnnotationId)) return f
      const { sourceAnnotationId, ...item } = f
      return item
    }) }
}

function ActionItemsEditor({ meeting, updateMeeting, workspace, standalone = false, onLocate, notify, onFlush, readOnly = false }) {
  const [suggestion, setSuggestion] = useState({ loading: false, result: null, candidates: [], error: '' })
  const [dragId, setDragId] = useState(null)
  const [dragOverId, setDragOverId] = useState(null)
  const items = [...(meeting.actionItems || [])].sort((a, b) => (a.order || 0) - (b.order || 0))
  const missingCount = items.filter(a => actionMissing(a).length).length

  const expansionKey = meeting.id + '.actions.expanded'
  const [expanded, setExpanded] = useState(() => {
    const saved = standalone && readViewSetting(expansionKey, null)
    return new Set(Array.isArray(saved) ? saved : items.slice(0, 1).map(a => a.id))
  })
  useLayoutEffect(() => {
    if (standalone) writeViewSetting(expansionKey, [...expanded])
  }, [standalone, expansionKey, expanded])
  const root = useRef(null)
  const focusField = useRef(null)
  useLayoutEffect(() => {
    if (!focusField.current) return
    const { id, field } = focusField.current
    const row = [...root.current.querySelectorAll('[data-action]')].find(el => el.dataset.action === id)
    const input = row?.querySelector('[data-field="' + field + '"]')
    input?.focus({ preventScroll: true })
    input?.scrollIntoView({ block: 'center' })
    focusField.current = null
  })
  function reveal(id, field) {
    focusField.current = { id, field }
    setExpanded(prev => new Set([...prev, id]))
  }
  function toggle(id) {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  const allOpen = items.every(a => expanded.has(a.id))
  const firstGap = items.find(a => actionMissing(a).length)
  function updateOne(id, patch) {
    updateMeeting(m => ({ ...m, actionItems: m.actionItems.map(a => a.id === id ? { ...a, ...patch, updatedAt: nowIso() } : a) }))
  }
  function addBlank() {
    const id = uid('action')
    reveal(id, 'desc')
    updateMeeting(m => ({ ...m, actionItems: [...m.actionItems, {
      id, desc: '', plan: '', standard: '', deadline: '', owner: '', department: '',
      sourceAnnotationId: null, sourceQuote: '', order: m.actionItems.length, createdAt: nowIso(), updatedAt: nowIso(),
    }] }))
  }
  function remove(id) {
    updateMeeting(m => ({ ...m, actionItems: m.actionItems.filter(a => a.id !== id).map((a, i) => ({ ...a, order: i })) }))
  }
  function move(index, delta) {
    updateMeeting(m => {
      const list = [...m.actionItems].sort((a, b) => (a.order || 0) - (b.order || 0))
      const next = index + delta
      if (next < 0 || next >= list.length) return m
      ;[list[index], list[next]] = [list[next], list[index]]
      return { ...m, actionItems: list.map((a, i) => ({ ...a, order: i })) }
    })
  }
  function reorderByDrag(sourceId, targetId) {
    if (!sourceId || !targetId || sourceId === targetId) return
    updateMeeting(m => {
      const list = [...m.actionItems].sort((a, b) => (a.order || 0) - (b.order || 0))
      const from = list.findIndex(a => a.id === sourceId)
      const to = list.findIndex(a => a.id === targetId)
      if (from < 0 || to < 0) return m
      const [moved] = list.splice(from, 1)
      list.splice(to, 0, moved)
      return { ...m, actionItems: list.map((a, i) => ({ ...a, order: i })) }
    })
  }
  async function structureItem(target) {
    if (suggestion.loading || !items.some(a => a.id === target?.id)) return
    setSuggestion({ loading: true, result: null, candidates: [], error: '' })
    try {
      await onFlush?.()
      const result = await mwApi('ai.structure-action', { id: meeting.id, actionId: target.id })
      result.target = target
      setSuggestion({ loading: false, result, candidates: result.items.map(item => ({ ...item, checked: true })), error: '' })
    } catch (error) {
      const missing = error.code === 'private_anchor' ? missingPersonalMarks(meeting) : []
      setSuggestion({ loading: false, result: null, candidates: [], error: errorMessage(error),
        target, missing, reviewing: missing.length > 0, anchorError: error.code === 'private_anchor' })
    }
  }
  function updateCandidate(index, key, value) {
    setSuggestion(prev => ({ ...prev, candidates: prev.candidates.map((c, i) => i === index ? { ...c, [key]: value } : c) }))
  }
  function toggleCandidate(index, checked) {
    setSuggestion(prev => ({ ...prev, candidates: prev.candidates.map((c, i) => i === index ? { ...c, checked } : c) }))
  }
  function confirmCandidates() {
    const picked = suggestion.candidates.filter(c => c.checked && (c.desc || '').trim())
    if (!picked.length) { notify?.('请至少勾选一条行动事项。'); return }
    const target = suggestion.result?.target
    if (picked.length !== 1) return notify?.('请选择一条建议。')
    if (items.find(a=>a.id===target.id)?.updatedAt !== target.updatedAt) return notify?.('原事项已更新，请重新整理。')
    const patch = {}
    for (const key of ACTION_FIELD_KEYS) {
      if (!target[key] || (key==='desc' && target.desc === target.sourceQuote.replace(/\s+/g,' ').trim()))
        patch[key] = picked[0][key] || target[key]
    }
    updateOne(target.id,patch)
    setSuggestion({loading:false,result:null,candidates:[],error:''})
    return notify?.('已采用建议，手动填写的字段已保留。')
  }
  const suggestionModal = suggestion.result ? h(Modal, {
    title: '整理此项 · 仅补空字段和原始描述', width: 920, onClose: () => setSuggestion(prev => ({ ...prev, result: null, candidates: [] })),
    footer: [
      h(Button, { key: 'cancel', onClick: () => setSuggestion(prev => ({ ...prev, result: null, candidates: [] })) }, '取消'),
      h(Button, { key: 'add', tone: 'primary', onClick: confirmCandidates }, '采用所选建议'),
    ],
  }, [
    D({ key: 'warn', className: 'mw-notice warn', style: { marginBottom: 8 } }, [
      ...(suggestion.result.warnings || []).map((w, i) => h('div', { key: i }, w)),
    ]),
    suggestion.candidates.length ? D({ key: 'list' }, suggestion.candidates.map((c, i) => D({ key: i, className: 'mw-item-card' }, [
      D({ key: 'h', className: 'mw-item-head' }, [
        h('input', { key: 'c', type: 'checkbox', checked: c.checked, onChange: e => toggleCandidate(i, e.target.checked) }),
        h('span', { key: 'i', className: 'mw-item-index' }, `候选 ${i + 1}`),
        c.missingFields?.length ? h(Badge, { key: 'm', tone: 'yellow' }, `待补：${c.missingFields.join('、')}`) : h(Badge, { key: 'm', tone: 'green' }, '字段完整'),
        h('span', { key: 's', className: 'mw-grow' }),
        h(Button, { key: 'del', size: 'sm', onClick: () => setSuggestion(prev => ({ ...prev, candidates: prev.candidates.filter((_, j) => j !== i) })) }, '不采用'),
      ]),
      D({ key: 'g', className: 'mw-grid3' }, ACTION_FIELD_KEYS.map(key => h('label', { key, className: 'mw-field' }, [
        h('span', { key: 'l', className: 'mw-field-title' }, ACTION_FIELD_LABELS[key]),
        key === 'plan' || key === 'standard'
          ? h('textarea', { className: 'mw-textarea', rows: 2, value: c[key] || '', onChange: e => updateCandidate(i, key, e.target.value) })
          : h('input', { className: 'mw-input', value: c[key] || '', onChange: e => updateCandidate(i, key, e.target.value) }),
      ]))),
      c.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, `来源：${c.sourceQuote}`) : null,
      c.confirmations?.length ? h('div', { key: 'cf', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, `请确认：${c.confirmations.join('；')}`) : null,
    ]))) : h('div', { key: 'empty', className: 'mw-empty-inline' }, '没有可采用的整理建议。'),
  ]) : null

  function closeReview() { setSuggestion(prev => ({ ...prev, reviewing: false })) }
  function confirmReview() {
    updateMeeting(m => unlinkMissingMarks(m, suggestion.missing))
    // structureItem flushes the change before requesting any model input.
    void structureItem(suggestion.target)
  }
  return D({ ref: root, className: 'mw-action-editor' }, [
    suggestion.reviewing && h(Modal, { key: 'review', title: '核对失效的个人标注', onClose: closeReview,
      footer: [
        h(Button, { key: 'cancel', onClick: closeReview }, '取消'),
        h(Button, { key: 'confirm', tone: 'primary', onClick: confirmReview }, '解除关联并继续整理'),
      ] }, [
      D({ key: 'hint', className: 'mw-notice warn' }, '以下原句已找不到。请核对当前记录，确认其中没有改写后仍需保密的内容。如有，请取消并在会议记录中重新标记「需跟进」。'),
      ...suggestion.missing.map(a => D({ key: a.id, className: 'mw-quote' }, a.quote)),
      h('h3', { key: 'label' }, '当前会议记录'),
      h('pre', { key: 'record', className: 'mw-pre', style: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } }, meeting.record.plainText),
      D({ key: 'note', className: 'mw-small' }, '确认后将移除以上失效标注，保留会议原文、跟进事项和完成状态。保存并通过隐私检查后，仅发送当前事项的来源原文和会议日期给 AI。'),
    ]),
    D({ key: 'top', className: 'mw-row mw-row-wrap mw-action-tools' }, [
      Span({ key: 'c', className: 'mw-small mw-muted', role: 'status' },
        standalone ? `共 ${items.length} 条 · ${items.length - missingCount} 条信息完整` : `${items.length} 条行动事项`),
      standalone && firstGap && h(Button, { key: 'gap', size: 'sm', tone: 'ghost',
        onClick: () => reveal(firstGap.id, ACTION_FIELD_KEYS.find(k => !String(firstGap[k] || '').trim())) },
        h(Icon, { name: 'warning' }), `${missingCount} 条待补充`, h(Icon, { name: 'chevronRight', size: 13 })),
      Span({ key: 'g', className: 'mw-grow' }),
      standalone && items.length > 0 && h(Button, { key: 'toggle', size: 'sm', tone: 'ghost',
        onClick: () => setExpanded(new Set(allOpen ? [] : items.map(a => a.id))) }, allOpen ? '全部收起' : '全部展开'),
      !readOnly && h(Button, { key: 'add', size: 'sm', tone: standalone ? 'primary' : '', onClick: addBlank },
        h(Icon, { name: 'plus' }), standalone ? '新增事项' : '手动新增'),
    ]),
    suggestion.error ? h(Notice, { key: 'err', tone: 'error', style: { marginBottom: 6 } }, [
      D({ key: 'm' }, suggestion.missing?.length ? `有 ${suggestion.missing.length} 条个人标注找不到原句，尚未发送给 AI。` : `AI 整理失败：${suggestion.error}`),
      suggestion.missing?.length ? h(Button, { key: 'review', size: 'sm', onClick: () => setSuggestion(prev => ({ ...prev, reviewing: true })) }, '核对失效标注')
        : !suggestion.anchorError && h(Button, { key: 'retry', size: 'sm', onClick: () => structureItem(suggestion.target), style: { marginTop: 4 } }, '重试'),
    ]) : null,
    items.length ? items.map((a, i) => {
      const missing = actionMissing(a)
      const open = !standalone || expanded.has(a.id)
      const summary = [a.owner, a.department, a.deadline].filter(Boolean).join(' · ')
      return D({
        key: a.id, 'data-action': a.id, className: `mw-item-card mw-action-entry ${dragOverId === a.id ? 'mw-drop-target' : ''}`,
        onDragOver: dragId ? e => { e.preventDefault(); setDragOverId(a.id) } : undefined,
        onDragLeave: () => setDragOverId(prev => prev === a.id ? null : prev),
        onDrop: dragId ? e => { e.preventDefault(); reorderByDrag(dragId, a.id); setDragId(null); setDragOverId(null) } : undefined,
      }, [
        D({ key: 'h', className: 'mw-action-heading' },
          !readOnly && Span({ className: 'mw-drag-handle', draggable: true, title: '拖动排序',
            onDragStart: e => { setDragId(a.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', a.id) },
            onDragEnd: () => { setDragId(null); setDragOverId(null) } }, '⠿'),
          Span({ className: 'mw-action-number' }, i + 1),
          standalone && Btn({ type: 'button', className: 'mw-action-toggle', 'aria-expanded': open, onClick: () => toggle(a.id) },
            h(Icon, { name: open ? 'chevronDown' : 'chevronRight' }),
            Span({ className: 'mw-list-main' }, Span({ className: 'mw-list-title' }, a.desc || '未命名行动事项'),
              !open && summary && Span({ className: 'mw-list-sub' }, summary))),
          Span({ className: 'mw-field-status', title: missing.join('、') },
            h(Icon, { name: missing.length ? 'edit' : 'check', size: 13 }), missing.length ? `待补 ${missing.length} 项` : '信息完整'),
          !standalone && Span({ className: 'mw-grow' }),
          !readOnly && D({ className: 'mw-row mw-gap4' },
            h(IconButton, { icon: 'chevronUp', title: '上移', disabled: i === 0, onClick: () => move(i, -1) }),
            h(IconButton, { icon: 'chevronDown', title: '下移', disabled: i === items.length - 1, onClick: () => move(i, 1) }),
            h(IconButton, { icon: 'trash', title: '删除行动事项', onClick: () => {
              if (window.confirm('删除这条行动事项？原始会议记录不会被删除。')) remove(a.id)
            } }))),
        open && D({ key: 'fields', className: 'mw-action-fields' },
          ...ACTION_FIELD_KEYS.map(key => {
            const label = ACTION_FIELD_LABELS[key]
            const props = { className: key === 'plan' ? 'mw-textarea' : 'mw-input', 'data-field': key, 'data-position': 'action.' + a.id + '.' + key, 'aria-label': label,
              value: a[key] || '', readOnly, onChange: e => updateOne(a.id, { [key]: e.target.value }) }
            return Lbl({ key, className: 'mw-field' },
              Span({ className: 'mw-field-title' }, label, missing.includes(label) && Span({ className: 'mw-missing' }, '待补')),
              key === 'plan' ? TA({ ...props, rows: 2, placeholder: '写明具体步骤和交付内容' }) : Inp(props))
          })),
        open && a.sourceQuote && D({ key: 'source', className: 'mw-action-source' },
          h('details', { className: 'mw-grow' }, h('summary', null, '来源原文'), D({ className: 'mw-quote' }, a.sourceQuote)),
          onLocate && h(Button, { size: 'sm', tone: 'ghost', onClick: () => onLocate(a.sourceQuote, 0) }, '定位原文'),
          !readOnly && h(Button, { size: 'sm', tone: 'ghost', disabled: suggestion.loading, onClick: () => structureItem(a) },
            h(Icon, { name: 'sparkles' }), 'AI 整理此项')),
      ])
    }) : h(EmptyState, { key: 'empty', title: '暂无行动事项' }, '选中会议记录中的文字并标记为「行动」，或手动新增。'),
    suggestionModal,
  ])
}

function AnnotationsPanel({ meeting, updateMeeting, onLocate, notify }) {
  const annotations = meeting.annotations || []
  function update(id, patch) { updateMeeting(m => ({ ...m, annotations: m.annotations.map(a => a.id === id ? { ...a, ...patch, updatedAt: nowIso() } : a) })) }
  function remove(ann) {
    if (!window.confirm('移除这条标注？这不会删除原文，也不会自动删除已生成的行动事项或跟进事项。')) return
    updateMeeting(m => ({ ...m, annotations: m.annotations.filter(a => a.id !== ann.id) }))
  }
  const plain = meeting.record.plainText || ''
  return D({ className: 'mw-annotations' }, [
    D({ key: 'hint', className: 'mw-xs mw-muted', style: { marginBottom: 8, lineHeight: 1.65 } }, '生成正式纪要时，系统会在发送给 AI 前排除「不相关」的原文。需跟进事项可在跟进清单中管理。'),
    annotations.length ? annotations.map(ann => {
      const meta = ANN_META[ann.type] || ANN_META.highlight
      const source = plain.replace(/\s/g,'')
      const quote = ann.quote.replace(/\s/g,'')
      const found = !ann.orphaned && quote && source.includes(quote)
      const ambiguous = ['followup', 'irrelevant'].includes(ann.type) && found && source.indexOf(quote, source.indexOf(quote) + 1) >= 0
      return D({ key: ann.id, className: 'mw-item-card' }, [
        D({ key: 'h', className: 'mw-item-head' }, [
          h('span', { key: 'd', className: `mw-dot ${meta.tone}` }),
          h('select', { key: 't', className: 'mw-select', style: { width: 132, minHeight: 25, padding: '2px 6px', fontSize: 11 }, value: ann.type, onChange: e => {
            if (ann.type === 'irrelevant' && !window.confirm('更改后这段原文可能进入正式纪要，确认继续？')) return
            update(ann.id, { type: e.target.value })
          } }, Object.entries(ANN_META).map(([k, v]) => h('option', { key: k, value: k }, v.label))),
          (!found || ambiguous) ? h(Badge, { key: 'o', tone: 'yellow' }, ambiguous ? '原文重复，请重新标注完整句子' : '原文未定位') : null,
          h('span', { key: 'sp', className: 'mw-grow' }),
          h(IconButton, { key: 'loc', icon: 'eye', title: '定位原文', onClick: () => onLocate && onLocate(ann.quote, ann.start || 0) }),
          h(IconButton, { key: 'x', icon: 'trash', title: '移除标注', onClick: () => remove(ann) }),
        ]),
        h('div', { key: 'q', className: 'mw-quote' }, ann.quote),
      ])
    }) : h(EmptyState, { title: '尚无会议标注' }, '在会议记录中选中文字，使用浮动条或 Alt/Option + 1–4 快速标注。')
  ])
}


/* ---- 40-home-calendar.js ---- */
function MeetingInlineRow({ meeting, onOpen, showDate = true }) {
  const { date, title, location, status } = meeting
  const subtitle = showDate ? fmtTimeLabel(meeting) : meeting.endTime ? '至 ' + meeting.endTime : ''
  return Btn({ type: 'button', className: 'mw-home-row', onClick: () => onOpen(meeting.id), title },
    Span({ className: 'mw-dateblock' }, showDate ? fmtShortDate(date) : meeting.startTime || (meeting.allDay ? '全天' : '待定')),
    Span({ className: 'mw-list-main' },
      Span({ className: 'mw-list-title' }, title || '未命名会议'),
      Span({ className: 'mw-list-sub' }, [subtitle, location].filter(Boolean).join(' · '))),
    h(StatusBadge, { status }), h(Icon, { name: 'chevronRight', size: 14 }))
}

function HomeView({ meetings, followUps, onOpenMeeting, onGo, onNewMeeting, onCompleteFollowUp, today }) {
  const [selection, setSelection] = useState(null)
  const day = selection || today
  const date = new Date(day + 'T12:00:00')
  const offset = (date.getDay() + 6) % 7
  const relativeDay = n => localDateStr(new Date(date.getFullYear(), date.getMonth(), date.getDate() + n))
  const live = meetings.filter(m => !m.deletedAt && m.status !== 'archived').sort(compareMeetingStart)
  const days = new Map()
  for (const m of live) {
    if (!days.has(m.date)) days.set(m.date, [])
    days.get(m.date).push(m)
  }
  const agenda = days.get(day) || []
  const upcoming = live.filter(m => m.date > today)
  const currentTime = localDateTimeStr().slice(11)
  const pending = live.filter(m => {
    if (!m.date || m.date > today || m.hasMinutes || m.status === 'completed') return false
    if (m.date < today) return true
    if (m.endTime) return m.endTime <= currentTime
    return m.status === 'to-organize' || m.status === 'draft'
  }).reverse()
  const tasks = followUps.filter(f => !f.completed)
  function rows(list, showDate = true) {
    return list.map(m => h(MeetingInlineRow, {
      key: m.id, meeting: m, showDate,
      onOpen: id => onOpenMeeting(id, undefined, { fallbackTab: m.status === 'upcoming' && m.date > today ? 'info' : m.hasMinutes ? 'minutes' : 'record' }),
    }))
  }
  function heading(icon, title, count, action) {
    return D({ className: 'mw-home-head' }, h(Icon, { name: icon, size: 18 }), h('h3', null, title),
      Span({ className: 'mw-count' }, count), Span({ className: 'mw-grow' }), action)
  }
  function link(label, page) {
    return h(Button, { tone: 'ghost', size: 'sm', onClick: () => onGo(page) }, label, h(Icon, { name: 'chevronRight', size: 13 }))
  }
  return D({ className: 'mw-page mw-scroll' }, D({ className: 'mw-dashboard' },
    D({ className: 'mw-page-head' },
      D({ className: 'mw-grow' }, h('h1', { className: 'mw-page-title' }, '会议概览'),
        P({ className: 'mw-page-sub' }, fmtDateCN(today, true))),
      D({ className: 'mw-row' },
        h(Button, { onClick: () => onGo('import') }, h(Icon, { name: 'import' }), '导入日程'),
        h(Button, { tone: 'primary', onClick: () => onGo('record-quick') }, h(Icon, { name: 'edit' }), '快速记录'))),
    D({ className: 'mw-home-grid' },
      D({ className: 'mw-home-stack' },
        D({ className: 'mw-panel mw-home-panel' },
          heading('calendar', day === today ? '今日会议' : fmtShortDate(day) + ' 会议', agenda.length,
            D({ className: 'mw-row mw-gap4' },
              h(IconButton, { icon: 'chevronLeft', label: '上一周', onClick: () => setSelection(relativeDay(-7)) }),
              h(Button, { size: 'sm', onClick: () => setSelection(null), disabled: day === today }, '今天'),
              h(IconButton, { icon: 'chevronRight', label: '下一周', onClick: () => setSelection(relativeDay(7)) }))),
          D({ className: 'mw-week' }, Array.from('一二三四五六日', (label, i) => {
            const key = relativeDay(i - offset)
            const count = days.get(key)?.length || 0
            return Btn({ key, type: 'button', 'aria-pressed': key === day, 'aria-current': key === today ? 'date' : undefined,
              title: fmtDateCN(key, true) + ' · ' + count + ' 场会议', onClick: () => setSelection(key) },
              Span(null, '周' + label), h('b', null, Number(key.slice(-2))), h('i', { hidden: !count }))
          })),
          agenda.length ? rows(agenda, false) : D({ className: 'mw-agenda-empty' },
            Span({ className: 'mw-empty-icon' }, h(Icon, { name: 'calendar', size: 26 })),
            h('strong', null, day === today ? '今天暂无会议' : '当天暂无会议'),
            h(Button, { tone: 'ghost', onClick: () => onNewMeeting(day) }, h(Icon, { name: 'plus' }), '安排会议'))),
        D({ className: 'mw-panel mw-home-panel' },
          heading('clock', '即将召开', upcoming.length, link('全部会议', 'meetings')),
          upcoming.length ? rows(upcoming.slice(0, 6)) : D({ className: 'mw-empty-inline' }, '暂无后续会议安排'))),
      D({ className: 'mw-home-stack' },
        D({ className: 'mw-panel mw-home-panel' },
          heading('followup', '我的待跟进', tasks.length, link('查看全部', 'followups')),
          tasks.length ? tasks.slice(0, 8).map(f => {
            return D({ key: f.id, className: 'mw-home-row' },
              Inp({ type: 'checkbox', checked: false, 'aria-label': '完成跟进 ' + f.title, onChange: () => onCompleteFollowUp(f) }),
              Btn({ type: 'button', className: 'mw-list-main', title: f.title, onClick: () => f.meetingId ?
                onOpenMeeting(f.meetingId, f.sourceAnnotationId ? 'record' : 'followups') : onGo('followups') },
                Span({ className: 'mw-list-title' }, f.title || '未命名跟进事项'),
                Span({ className: 'mw-list-sub' }, f.meetingTitle || '未命名会议')))
          }) : D({ className: 'mw-empty-inline' }, '暂无待跟进事项。在记录中选中文字，标记为「需跟进事项」即可添加。')),
        h(PendingMinutes, { pending, heading, rows })))))
}

function PendingMinutes({ pending, heading, rows }) {
  const [expanded, setExpanded] = useState(false)
  return D({ className: 'mw-panel mw-home-panel' },
    heading('edit', '待整理纪要', pending.length, pending.length > 8 &&
      h(Button, { tone: 'ghost', size: 'sm', onClick: () => setExpanded(!expanded) }, expanded ? '收起' : '展开全部')),
    pending.length ? rows(expanded ? pending : pending.slice(0, 8)) : D({ className: 'mw-empty-inline' }, '暂无待整理的纪要'))
}

function calendarMonth(date, delta) {
  const year = date.getFullYear(), month = date.getMonth() + delta
  const last = new Date(year, month + 1, 0).getDate()
  return new Date(year, month, Math.min(date.getDate(), last))
}

function MonthPicker({ date, onPick }) {
  const [year, setYear] = useState(null)
  const wrap = useRef(null)
  const trigger = useRef(null)
  const open = year !== null
  useEffect(() => {
    if (!open) return
    const outside = e => { if (!wrap.current?.contains(e.target)) setYear(null) }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  function close() {
    setYear(null)
    trigger.current.focus()
  }
  return D({ ref: wrap, className: 'mw-month-picker', onKeyDown: e => {
    if (open && e.key === 'Escape') { e.stopPropagation(); close() }
  } },
    Btn({ type: 'button', ref: trigger, className: 'mw-month-title', 'aria-expanded': open,
      title: '跳转到月份', onClick: () => setYear(open ? null : date.getFullYear()) },
      date.getFullYear() + '年' + (date.getMonth() + 1) + '月', h(Icon, { name: 'chevronDown' })),
    open && D({ className: 'mw-month-popup', role: 'group', 'aria-label': '选择月份' },
      D({ className: 'mw-row' },
        h(IconButton, { icon: 'chevronLeft', title: '上一年', disabled: year <= 1000, onClick: () => setYear(year - 1) }),
        h('strong', { className: 'mw-grow', 'aria-live': 'polite' }, year + '年'),
        h(IconButton, { icon: 'chevronRight', title: '下一年', disabled: year >= 9999, onClick: () => setYear(year + 1) })),
      D({ className: 'mw-month-options' }, Array.from({ length: 12 }, (_, i) =>
        Btn({ key: i, type: 'button', 'aria-pressed': year === date.getFullYear() && i === date.getMonth(),
          onClick: () => {
            onPick(calendarMonth(date, (year - date.getFullYear()) * 12 + i - date.getMonth()))
            close()
          } }, i + 1 + '月')))))
}

function CalendarView({ onImport, meetings, selectedDay, onSelectDay, onOpenMeeting, onNewMeeting }) {
  const today = localDateStr()
  const date = new Date(selectedDay + 'T12:00:00')
  const year = date.getFullYear(), month = date.getMonth()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const eventLimit = 4
  const weeks = Math.ceil((offset + new Date(year, month + 1, 0).getDate()) / 7)
  const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const grid = useRef(null)
  const focusDay = useRef(false)
  const byDate = useMemo(() => {
    const map = new Map()
    for (const m of meetings) {
      if (m.deletedAt || !m.date) continue
      if (!map.has(m.date)) map.set(m.date, [])
      map.get(m.date).push(m)
    }
    for (const list of map.values()) list.sort(compareMeetingStart)
    return map
  }, [meetings])
  const agenda = byDate.get(selectedDay) || []
  const monthCount = [...byDate].reduce((n, [key, list]) => n + (key.slice(0, 7) === selectedDay.slice(0, 7) ? list.length : 0), 0)
  function select(target, focus = false) {
    if (target.getFullYear() < 1000 || target.getFullYear() > 9999) return
    const next = localDateStr(target)
    focusDay.current = focus && next !== selectedDay
    onSelectDay(next)
  }
  useLayoutEffect(() => {
    const active = grid.current.querySelector('.mw-cal-day[aria-pressed=true]')
    if (focusDay.current) active?.focus({ preventScroll: true })
    active?.parentElement.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    focusDay.current = false
  }, [selectedDay])
  function move(e, day) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    const col = (day.getDay() + 6) % 7
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -col, End: 6 - col }[e.key]
    if (delta !== undefined) {
      e.preventDefault()
      select(new Date(day.getFullYear(), day.getMonth(), day.getDate() + delta), true)
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault()
      select(calendarMonth(day, e.key === 'PageUp' ? -1 : 1), true)
    }
  }
  function open(m) {
    onSelectDay(m.date)
    onOpenMeeting(m.id)
  }
  function cell(i) {
    const day = new Date(year, month, 1 + i - offset)
    if (day.getFullYear() < 1000 || day.getFullYear() > 9999) {
      return D({ key: i, className: 'mw-cal-cell', 'aria-hidden': true })
    }
    const key = localDateStr(day)
    const list = byDate.get(key) || []
    const selected = key === selectedDay
    const label = fmtDateCN(key, true) + '，' + list.length + ' 场会议'
    return D({ key, className: 'mw-cal-cell', 'data-other': day.getMonth() !== month, 'data-selected': selected },
      Btn({ type: 'button', className: 'mw-cal-day', 'aria-label': label, title: label,
        'aria-current': key === today ? 'date' : undefined, 'aria-pressed': selected, tabIndex: selected ? 0 : -1,
        onClick: () => select(day), onKeyDown: e => move(e, day) },
        Span({ className: 'mw-cal-number' }, day.getDate()),
        list.length > 0 && Span({ className: 'mw-cal-count' }, list.length)),
      ...list.slice(0, eventLimit).map(m => Btn({ key: m.id, type: 'button', className: 'mw-cal-event', 'data-status': m.status,
        onClick: () => open(m), title: [fmtTimeLabel(m), m.title, m.location].filter(Boolean).join(' · ') },
        m.startTime && Span(null, m.startTime), Span({ className: 'mw-ellipsis' }, m.title || '未命名会议'))),
      list.length > eventLimit && Btn({ type: 'button', className: 'mw-cal-more', onClick: () => select(day) }, '另有 ' + (list.length - eventLimit) + ' 场'))
  }
  return D({ className: 'mw-calendar mw-scroll' },
    D({ className: 'mw-calendar-main' },
      D({ className: 'mw-calendar-head' },
        h(MonthPicker, { date, onPick: select }),
        Span({ className: 'mw-cal-total' }, monthCount + ' 场会议'),
        Span({ className: 'mw-grow' }),
        h(Button, { size: 'sm', onClick: onImport }, h(Icon, {name:'import'}), '日历导入'),
        h(IconButton, { icon: 'chevronLeft', title: '上个月', onClick: () => select(calendarMonth(date, -1)) }),
        h(Button, { size: 'sm', onClick: () => onSelectDay(today), title: '回到今天' }, '今天'),
        h(IconButton, { icon: 'chevronRight', title: '下个月', onClick: () => select(calendarMonth(date, 1)) })),
      D({ className: 'mw-calendar-grid', ref: grid, role: 'group', 'aria-label': '会议日历，方向键切换日期，Page Up 和 Page Down 切换月份',
        style: { gridTemplateRows: '30px repeat(' + weeks + ', auto)', '--weeks': weeks } },
        ...weekdays.map(w => D({ key: w, className: 'mw-cal-weekday' }, w)),
        ...Array.from({ length: weeks * 7 }, (_, i) => cell(i)))),
    h('section', { className: 'mw-agenda', 'aria-label': '当日安排' },
      D({ className: 'mw-agenda-head' },
        D({ className: 'mw-grow', 'aria-live': 'polite' },
          h('h2', null, (month + 1) + '月' + date.getDate() + '日', Span(null, weekdays[(date.getDay() + 6) % 7])),
          Span({ className: 'mw-small mw-muted' }, (selectedDay === today ? '今天 · ' : '') + agenda.length + ' 场会议')),
        h(Button, { size: 'sm', onClick: () => onNewMeeting(selectedDay) }, h(Icon, { name: 'plus' }), '安排会议')),
      D({ key: selectedDay, className: 'mw-agenda-list mw-scroll' },
        agenda.length ? agenda.map(m => Btn({ key: m.id, type: 'button', className: 'mw-agenda-row', onClick: () => open(m) },
          Span({ className: 'mw-row' }, h(Icon, { name: 'clock', size: 14 }), fmtTimeLabel(m),
            Span({ className: 'mw-grow' }), h(StatusBadge, { status: m.status })),
          h('strong', null, m.title || '未命名会议'),
          m.location && Span({ className: 'mw-row mw-muted mw-small' }, h(Icon, { name: 'pin', size: 14 }), m.location))) :
          D({ className: 'mw-cal-empty' }, h(Icon, { name: 'calendar', size: 24 }), '当天暂无会议'))))
}

function filterMeetingList(meetings, status, from, to) {
  return meetings.filter(m => {
    if (status === 'trash') { if (!m.deletedAt) return false }
    else {
      if (m.deletedAt) return false
      if (status === 'active') { if (m.status === 'archived') return false }
      else if (status !== 'all' && m.status !== status) return false
    }
    if (from && (!m.date || m.date < from)) return false
    if (to && (!m.date || m.date > to)) return false
    return true
  })
}

function nearestMeetings(rows, now) {
  return rows.map(meeting => ({ meeting, distance: Math.abs(meetingDateMs(meeting) - now) }))
    .sort((a, b) => a.distance - b.distance || compareMeetingStart(a.meeting, b.meeting))
    .map(row => row.meeting)
}

function useNearestMeetings(meetings, status, from, to) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(timer)
  }, [])
  return useMemo(() => nearestMeetings(filterMeetingList(meetings, status, from, to), now),
    [meetings, status, from, to, now])
}

function MeetingsView({ meetings, onOpenMeeting, onDuplicate, onDelete, onRestore, onArchive, onNewMeeting, onGo, cache }) {
  const initial = {query:'', status:'all', from:'', to:''}
  const [filters, setFilters] = useState(cache.filters || initial)
  const [expanded, setExpanded] = useState(cache.expanded || {})
  const {query, status, from, to} = filters
  const page = useRef(null)
  useLayoutEffect(() => { page.current.scrollTop = cache.top || 0 }, [])
  useLayoutEffect(() => { cache.filters = filters; cache.expanded = expanded }, [filters, expanded])
  function change(patch) {
    setFilters({...filters, ...patch})
    setExpanded({})
    page.current.scrollTop = 0
  }
  const hasFilters = Object.keys(initial).some(key => filters[key] !== initial[key])
  const terms = useMemo(() => meetingTerms(query), [query])
  const ordered = useNearestMeetings(meetings, status, from, to)
  const filtered = useMemo(() => searchMeetingRows(ordered, terms), [ordered, terms])
  const placeholder = '搜索会议名称和原始记录'
  function openRecord(row, index) {
    if (!row.hits.length) return onOpenMeeting(row.id, row.recordText ? 'record' : 'info')
    onOpenMeeting(row.id, 'record', {recordJump:{terms, id:row.id, index}})
  }
  return D({ ref:page, onScroll:e => { cache.top = e.currentTarget.scrollTop }, className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'left' }, [h('h1', { key: 't', className: 'mw-page-title' }, '会议管理'), h('p', { key: 's', className: 'mw-page-sub' }, '多个关键词用空格分隔，同一场会议的名称和原始记录合起来须包含全部关键词。')]),
      D({ key: 'right', className: 'mw-grow mw-row mw-row-wrap', style: { justifyContent: 'flex-end' } }, [
        h(Button, { key: 'cal', onClick: () => onGo('calendar') }, [h(Icon, { key: 'i', name: 'calendar' }), '日历视图']),
      ]),
    ]),
    D({ key: 'filters', className: 'mw-panel mw-panel-pad' }, [
      D({ key: 'row1', className: 'mw-row mw-row-wrap mw-filters' }, [
        D({ key: 'search', className: 'mw-grow', style: { position: 'relative', minWidth: 220, flexBasis: 320 } }, [h(Icon, { name: 'search', style: { position: 'absolute', margin: '8px 0 0 8px', color: 'var(--dsw-alias-label-secondary)' } }), h('input', { className: 'mw-input', style: { paddingLeft: 28 }, type: 'search', 'aria-label': '搜索会议', value: query, placeholder, onChange: e => change({query:e.target.value}) })]),
        h('select', { key: 'st', className: 'mw-select', 'aria-label': '会议状态', value: status, onChange: e => change({status:e.target.value}) }, [
          h('option', { key: 'all', value: 'all' }, '全部会议（含已归档）'),
          h('option', { key: 'a', value: 'active' }, '未归档会议'),
          ...STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label)), h('option', { key: 't', value: 'trash' }, '回收站'),
        ]),
        h('label', { key: 'from', className: 'mw-row mw-xs mw-muted' }, ['从', h('input', { type: 'date', className: 'mw-input', value: from, onChange: e => change({from:e.target.value}) })]),
        h('label', { key: 'to', className: 'mw-row mw-xs mw-muted' }, ['到', h('input', { type: 'date', className: 'mw-input', value: to, onChange: e => change({to:e.target.value}) })]),
      ]),
      D({ key: 'row2', className: 'mw-row mw-row-wrap', style: { marginTop: 8 } }, [
        h('span', { key: 'c', className: 'mw-small mw-muted', role: 'status' }, from && to && from > to ? '开始日期不能晚于结束日期' : `找到 ${filtered.length} 场会议`),
        hasFilters && h(Button, {key:'reset', size:'sm', tone:'ghost', onClick:() => change(initial)}, '重置筛选'),
      ]),
    ]),
    D({ key: 'list', className: 'mw-section' }, [
      filtered.length && terms.length ? filtered.map(row => h(RecordResult, {
        key:row.id, row, trash:status === 'trash', onRestore, openRecord, limit:expanded[row.id] || 1,
        setLimit:n => setExpanded({...expanded, [row.id]:n}),
      })) : filtered.length ? D({ className: 'mw-panel mw-meeting-list' }, h('table', { className: 'mw-table' }, [
        h('thead', { key: 'h' }, h('tr', null, [h('th', { key: 't' }, '会议'), h('th', { key: 'd' }, '时间'), h('th', { key: 's' }, '状态'), h('th', { key: 'c' }, '事项'), h('th', { key: 'a' }, '操作')])),
        h('tbody', { key: 'b' }, filtered.map(m => h('tr', { key: m.id }, [
          h('td', { key: 't', style: { minWidth: 220 } }, [h('button', { type: 'button', className: 'mw-btn mw-btn-ghost', style: { padding: 0, minHeight: 0, fontWeight: 600, textAlign: 'left', whiteSpace: 'normal' }, onClick: () => onOpenMeeting(m.id) }, m.title || '未命名会议'), h('div', { key: 'x', className: 'mw-xs mw-muted' }, m.location || '地点待定')]),
          h('td', { key: 'd' }, [h('div', { key: 'd' }, fmtDateCN(m.date)), h('div', { key: 't', className: 'mw-xs mw-muted' }, fmtTimeLabel(m))]),
          h('td', { key: 's' }, h(StatusBadge, { status: m.status })),
          h('td', { key: 'c', className: 'mw-xs mw-muted' }, [m.actionCount ? `${m.actionCount} 条行动事项` : null, m.followPending ? `${m.followPending} 条待跟进` : null].filter(Boolean).join(' · ') || '—'),
          h('td', { key: 'a' }, D({ className: 'mw-row mw-row-wrap', style: { gap: 4 } }, status === 'trash' ? [
            h(Button, { key: 'r', size: 'sm', tone: 'primary', onClick: () => onRestore(m.id) }, '恢复'),
          ] : [
            h(Button, { key: 'o', size: 'sm', onClick: () => onOpenMeeting(m.id) }, m.status === 'archived' ? '查看' : '打开'),
            h(Button, { key: 'dup', size: 'sm', title: '只复制基本信息和参会人员文本，不复制记录、纪要、行动事项及个人跟进', onClick: () => onDuplicate(m.id) }, '复制'),
            h(Button, { key: 'ar', size: 'sm', onClick: () => onArchive(m) }, m.status === 'archived' ? '取消归档' : '归档'),
            h(Button, { key: 'del', size: 'sm', tone: 'danger', onClick: () => onDelete(m) }, '删除'),
          ])),
        ]))),
      ])) : h(EmptyState, { title: status === 'trash' ? '回收站为空' : '没有符合条件的会议' }, status === 'trash' ? '删除的会议会先进入回收站，可在此恢复。' : '调整筛选条件，或直接新建一场会议。', h('div', { key: 'a' }, h(Button, { key: 'n', tone: 'primary', onClick: onNewMeeting }, '新建会议'))),
    ]),
  ])
}


/* ---- 41-record-search.js ---- */
function meetingTerms(query) {
  return [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))]
}

function recordHits(text, terms) {
  const hits = []
  for (const term of terms) {
    const pattern = new RegExp(term.replace(/[.*+?^$()|[\]\\]/g, '\\$&'), 'giu')
    for (const {index: start, 0: word} of text.matchAll(pattern)) {
      const end = start + word.length
      hits.push({start, end})
    }
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end)
  return hits.filter((hit, i) => !i || hit.start !== hits[i - 1].start)
}

function searchMeetingRows(rows, terms) {
  if (!terms.length) return rows
  const results = []
  for (const row of rows) {
    const title = (row.title || '').toLowerCase()
    const record = (row.recordText || '').toLowerCase()
    if (!terms.every(term => title.includes(term) || record.includes(term))) continue
    results.push({...row, titleHits:recordHits(row.title || '', terms), hits:recordHits(row.recordText || '', terms)})
  }
  return results
}

// Merge overlapping context windows, but keep dense transcripts readable.
function recordSnippets(text, hits) {
  const snippets = []
  for (let i = 0; i < hits.length; i++) {
    const {start, end} = hits[i]
    const left = Math.max(0, start - 80)
    const right = Math.min(text.length, end + 80)
    const prev = snippets.at(-1)
    if (prev && left <= prev.right) {
      const lastEnd = hits[i - 1].end
      if (right - prev.left <= 400 || start <= lastEnd) {
        prev.right = Math.max(prev.right, right)
        prev.until = i + 1
        continue
      }
      // Split the shared context once, never through a hit.
      prev.right = Math.floor((lastEnd + start) / 2)
    }
    snippets.push({left:Math.max(left, prev?.right || 0), right, first:i, until:i + 1})
  }
  return snippets
}

function highlightedText(text, hits, {left=0, right=text.length, first=0, until=hits.length} = {}) {
  const parts = []
  let cursor = left
  for (let i = first; i < until; i++) {
    const {start, end} = hits[i]
    if (end <= cursor) continue
    if (start > cursor) parts.push(text.slice(cursor, start))
    parts.push(h('mark', {key:start, 'data-hit':i}, text.slice(Math.max(cursor, start), end)))
    cursor = end
  }
  return [...parts, text.slice(cursor, right)]
}

function RecordResult({row, trash, onRestore, openRecord, limit, setLimit}) {
  const {hits, recordText:text} = row
  const snippets = recordSnippets(text, hits)
  const remaining = snippets.length - limit
  return D({className:'mw-panel mw-panel-pad', style:{marginBottom:12}},
    D({className:'mw-row mw-row-wrap'},
      h('strong', {className:'mw-grow', style:{overflowWrap:'anywhere'}}, highlightedText(row.title || '未命名会议', row.titleHits)),
      Span({className:'mw-small mw-muted'}, fmtDateCN(row.date), hits.length ? ' · 原文匹配 ' + hits.length + ' 处' : ' · 会议名称匹配'),
      h(StatusBadge, {status:row.status}),
      trash ? h(Button, {size:'sm', onClick:() => onRestore(row.id)}, '恢复') :
        h(Button, {size:'sm', onClick:() => openRecord(row, 0)}, row.recordText ? '查看原始记录' : '查看会议信息')),
    snippets.slice(0, limit).map(snippet => {
      const {left, right, first} = snippet
      return h(trash ? 'div' : 'button', {key:first, type:trash ? undefined : 'button',
        className:'mw-result-line', onClick:trash ? undefined : e =>
          openRecord(row, Number(e.target.dataset.hit ?? first))},
        left ? '…' : '', highlightedText(text, hits, snippet), right < text.length ? '…' : '')
    }),
    remaining > 0 && h(Button, {size:'sm', tone:'ghost', onClick:() => setLimit(limit + 20)},
      remaining > 20 ? '再显示 20 段' : '展开其余 ' + remaining + ' 段'),
    snippets.length > 1 && limit > 1 && h(Button, {size:'sm', tone:'ghost', onClick:() => setLimit(1)}, '收起'))
}

function RecordMatches({jump, meeting, editorRef, zoom, onClose}) {
  const text = meeting.record.plainText || ''
  const hits = useMemo(() => recordHits(text, jump.terms), [text, jump.terms])
  const [position, setPosition] = useState(jump.index)
  const index = Math.max(0, Math.min(position, hits.length - 1))
  const [missing, setMissing] = useState(false)
  useLayoutEffect(() => {
    const hit = hits[index]
    if (!hit) return
    // Wait for the editor to restore its HTML, caret and saved scroll position.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const el = editorRef.current
        if (!el) return
        const raw = el.textContent || ''
        const prefix = text.slice(0, hit.start).replace(/\s/g, '')
        const word = text.slice(hit.start, hit.end).replace(/\s/g, '')
        let start = 0, end = 0, count = 0
        for (let i = 0; i < raw.length; i++) {
          if (/\s/.test(raw[i])) continue
          if (count === prefix.length) start = i
          if (++count === prefix.length + word.length) { end = i + 1; break }
        }
        const range = end && raw.slice(start, end).replace(/\s/g, '') === word &&
          textOffsetRange(el, start, end)
        setMissing(!range)
        if (!range) return
        if (globalThis.CSS?.highlights && globalThis.Highlight) {
          const highlight = new Highlight(range)
          highlight.priority = 3
          CSS.highlights.set('mw-search', highlight)
        } else {
          const selection = window.getSelection()
          selection.removeAllRanges()
          selection.addRange(range)
        }
        el.scrollTop += (range.getBoundingClientRect().top - el.getBoundingClientRect().top) /
          (zoom / 100) - el.clientHeight / 2
      })
    })
    return () => {
      cancelAnimationFrame(frame)
      globalThis.CSS?.highlights?.delete('mw-search')
    }
  }, [hits, index, text, editorRef, zoom])
  return D({ className: 'mw-find' },
    Span({className:'mw-small', role:'status'}, !hits.length ? '原始记录已变化，未找到匹配内容' :
      (missing ? '无法定位 · ' : '原始记录 · ') + (index + 1) + ' / ' + hits.length),
    h(Button, {size:'sm', disabled:hits.length < 2, onClick:() => setPosition((index + hits.length - 1) % hits.length)}, '上一处'),
    h(Button, {size:'sm', disabled:hits.length < 2, onClick:() => setPosition((index + 1) % hits.length)}, '下一处'),
    h(IconButton, {icon:'close', title:'关闭搜索定位', onClick:onClose}))
}


/* ---- 49-snapshots.js ---- */
const SNAPSHOT_LABELS = {
  auto:'定时快照', edit:'开始编辑前', ai:'采用 AI 草稿前', rewrite:'AI 改写前',
  restore:'恢复版本前', recovery:'恢复本机草稿前',
}

function restoreSnapshotSection(current, saved, section) {
  const updatedAt = nowIso()
  if (section === 'record') {
    // Keep newer privacy/exclusion marks for review if the old text has no matching mark.
    const annotations = [...saved.annotations]
    for (const mark of current.annotations) {
      if (!['followup','irrelevant'].includes(mark.type)) continue
      if (annotations.some(a => a.quote === mark.quote && a.type === mark.type)) continue
      const id = annotations.some(a => a.id === mark.id) ? uid('annotation') : mark.id
      annotations.push({...mark, id, orphaned:true})
    }
    return {...current, annotations, record:{...current.record, ...saved.record, updatedAt}}
  }
  return {...current, status:['completed', 'archived'].includes(current.status) ? current.status : 'draft',
    minutes:{...current.minutes, ...saved.minutes, updatedAt}}
}

function SnapshotHistory({meeting, section, onBack, onClose, onCheckpoint, updateMeeting, notify}) {
  const record = section === 'record'
  const [list, setList] = useState(null)
  const [name, setName] = useState('')
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal
    mwApi('snapshot.list', {id:meeting.id}, signal).then(rows => {
      if (!signal.aborted) setList(rows.filter(row => row.sections.includes(record ? 'r' : 'm')))
    }).catch(e => { if (!signal.aborted) setError(errorMessage(e)) })
    return () => controller.abort()
  }, [meeting.id, record])
  useEffect(() => {
    if (!name) return
    const controller = new AbortController()
    const signal = controller.signal
    mwApi('snapshot.get', {id:meeting.id, name}, signal).then(value => {
      if (!signal.aborted) setPreview(value)
    }).catch(e => { if (!signal.aborted) setError(errorMessage(e)) })
    return () => controller.abort()
  }, [meeting.id, name])
  const text = !preview ? '' : record ? preview.record.plainText : minutesCompareText(preview.minutes.data)
  async function restore() {
    const scope = record ? '只恢复原始记录和关联标注，保留当前纪要、行动事项和个人跟进。请核对标注。'
      : '只将所选纪要恢复为草稿，保留原始记录、行动事项和个人跟进。'
    const blank = !text ? '该快照内容为空，恢复将清空当前正文。\n' : ''
    if (!window.confirm(blank + scope + '\n恢复前会先保存当前快照。继续吗？')) return
    setBusy(true)
    if (!await onCheckpoint(meeting, 'restore')) { setBusy(false); return }
    updateMeeting(m => restoreSnapshotSection(m, preview, section))
    onClose()
    notify(record ? '已恢复记录，正在保存。请核对关联标注。' : '已恢复纪要草稿，正在保存。')
  }
  async function copy() {
    try { await navigator.clipboard.writeText(text); notify('已复制快照内容。') }
    catch { notify('无法访问剪贴板，请在预览中选中文字复制。','error') }
  }
  return h(Modal, {
    title:(record ? '会议记录' : '正式纪要') + ' · 自动快照', width:900, onClose:busy ? undefined : onClose,
    footer:[
      h(Button,{key:'back',onClick:onBack,disabled:busy},'返回历史版本'),
      Span({key:'space',className:'mw-grow'}),
      h(Button,{key:'copy',onClick:copy,disabled:!text},'复制内容'),
      h(Button,{key:'restore',onClick:restore,disabled:!preview,busy,tone:'primary'},'恢复此版本'),
    ],
  }, [
    error && h(Notice,{key:'err',tone:'error'},error),
    D({key:'grid',className:'mw-grid2',style:{gridTemplateColumns:'minmax(180px, 1fr) minmax(0, 2fr)'}},[
      D({key:'list',className:'mw-panel mw-scroll',style:{maxHeight:420,overflow:'auto'}},
        !list ? (error ? null : h(Spinner)) : list.length ? list.map(row =>
          Btn({key:row.name,type:'button',className:'mw-list-row',disabled:busy,
            style:{width:'100%',textAlign:'left',cursor:'pointer',background:row.name===name?'var(--dsw-alias-bg-layer-2)':'transparent'},
            onClick:()=>{ if (name!==row.name) { setError(''); setPreview(null); setName(row.name) } }},
          D({className:'mw-list-main'},[D({key:'time'},fmtDateTime(new Date(row.time).toISOString())),
            D({key:'kind',className:'mw-list-sub'},SNAPSHOT_LABELS[row.kind])])))
        : D({className:'mw-empty-inline'},'暂无快照。内容变更后每 5 分钟自动保存。')),
      D({key:'preview',className:'mw-panel mw-panel-pad mw-scroll',style:{maxHeight:420,overflow:'auto'}},
        preview ? h('pre',{className:'mw-pre',style:{userSelect:'text'}},text || '（空白）')
        : name && !error ? h(Spinner) : '选择快照预览，可选中部分文字复制。'),
    ]),
  ])
}


/* ---- 50-record.js ---- */
function textOffsetRange(root, start, end) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let pos = 0
  let startNode = null, startOffset = 0, endNode = null, endOffset = 0
  let node
  while ((node = walker.nextNode())) {
    const len = node.nodeValue.length
    if (!startNode && start >= pos && start <= pos + len) { startNode = node; startOffset = start - pos }
    if (end >= pos && end <= pos + len) { endNode = node; endOffset = end - pos; if (!startNode) { startNode = node; startOffset = 0 } break }
    pos += len
  }
  if (!startNode || !endNode) return null
  try {
    const range = document.createRange()
    range.setStart(startNode, Math.max(0, Math.min(startOffset, startNode.nodeValue.length)))
    range.setEnd(endNode, Math.max(0, Math.min(endOffset, endNode.nodeValue.length)))
    return range
  } catch { return null }
}

function locateTextQuote(root, quote, hint = 0) {
  if (!root || !quote) return null
  const text = root.textContent || ''
  const positions = []
  let from = 0
  while (positions.length < 200) {
    const at = text.indexOf(quote, from)
    if (at < 0) break
    positions.push(at)
    from = at + Math.max(1, quote.length)
  }
  if (!positions.length) return null
  positions.sort((a, b) => Math.abs(a - hint) - Math.abs(b - hint))
  const start = positions[0]
  const range = textOffsetRange(root, start, start + quote.length)
  return range ? { start, end: start + quote.length, range } : null
}

function applyAnnotationHighlights(editor, annotations) {
  if (!editor || !globalThis.CSS || !globalThis.Highlight) return
  if (!CSS.highlights) return
  for (const type of Object.keys(ANN_META)) CSS.highlights.delete(`mw-${type}`)
  for (const type of Object.keys(ANN_META)) {
    const group = []
    for (const ann of annotations || []) {
      if (ann.type !== type || ann.orphaned || !ann.quote) continue
      const found = locateTextQuote(editor, ann.quote, Number(ann.start) || 0)
      if (found) group.push(found.range)
    }
    if (group.length) {
      const highlight = new Highlight()
      if (type === 'irrelevant') highlight.priority = 1
      group.forEach(range => { try { highlight.add(range) } catch {} })
      CSS.highlights.set(`mw-${type}`, highlight)
    }
  }
}

function selectRecordPreview(el) {
  const range = document.createRange()
  range.selectNodeContents(el)
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)
}

function buildRecordPreview(editor, preview, marks) {
  // Resolve every quote against the original offsets before removing overlapping ranges.
  const ranges = []
  let missing = 0
  for (const mark of marks) {
    const found = !mark.orphaned && locateTextQuote(editor, mark.quote, Number(mark.start) || 0)
    if (found) ranges.push([found.start, found.end])
    else missing++
  }
  const merged = []
  for (const [start, end] of ranges.sort((a, b) => a[0] - b[0])) {
    const last = merged.at(-1)
    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else merged.push([start, end])
  }
  const copy = editor.cloneNode(true)
  const blocks = [...copy.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,ul,ol,blockquote,pre')]
    .filter(el => el.textContent.trim())
  for (const [start, end] of merged.reverse()) textOffsetRange(copy, start, end)?.deleteContents()
  for (const block of blocks) {
    if (!block.textContent.trim() && !block.querySelector('img,table,hr')) block.remove()
  }
  preview.replaceChildren(...copy.childNodes)
  return missing
}

function RichEditor({ recordJump, onLookup, meeting, updateMeeting, editorRef, annotations, onAnnotate, notify, tools, footer, zoom }) {
  const [previewId, setPreviewId] = useState(null)
  const previewing = previewId !== null && previewId === meeting.id
  const previewRef = useRef(null)
  const [missing, setMissing] = useState(0)
  const hiddenMarks = JSON.stringify((annotations || []).filter(a => a.type === 'irrelevant')
    .map(({ start, quote, orphaned }) => ({ start, quote, orphaned })))
  const [jump, setJump] = useState(recordJump)
  const [findOpen, setFindOpen] = useState(false)
  const [findText, setFindText] = useState('')
  const [replaceText, setReplaceText] = useState('')
  const [selection, setSelection] = useState(null)
  const selectionRef = useRef(null)
  const annotationsRef = useRef(annotations)
  const searchRef = useRef(null)
  const matchRef = useRef(null)
  const resumeAt = useRef(null)
  const [matchLabel, setMatchLabel] = useState('')
  const [format, setFormat] = useState({})
  function closeSearch() {
    setFindOpen(false)
    editorRef.current?.focus()
  }
  function searchKeys(e) {
    if (previewing) return
    if (e.nativeEvent.isComposing) return
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault()
      setFindOpen(true)
      searchRef.current?.select()
    } else if (findOpen && e.key === 'Escape') {
      e.stopPropagation()
      closeSearch()
    }
  }
  annotationsRef.current = annotations
  selectionRef.current = selection

  const previousText = useRef('')
  const emit = useCallback(() => {
    const el = editorRef.current
    if (!el) return
    const before = previousText.current
    const after = el.textContent || ''
    previousText.current = after
    updateMeeting(m => {
      const annotations = reanchorMarks(m.annotations,before,after)
      const links = new Map(annotations.filter(a=>!a.orphaned).map(a=>[a.id,a.quote]))
      const beforeLinks = new Map(m.annotations.map(a => [a.id, a.quote]))
      const followUps = m.followUps.map(f => {
        const quote = links.get(f.sourceAnnotationId)
        const old = beforeLinks.get(f.sourceAnnotationId)
        return quote && old && quote !== old && f.title === old.trim() ? { ...f, title: quote.trim() } : f
      })
      let actionItems = m.actionItems
      for (const [i,a] of m.actionItems.entries()) {
        const quote = links.get(a.sourceAnnotationId)
        if (!quote || quote===a.sourceQuote) continue
        if (actionItems===m.actionItems) actionItems=[...m.actionItems]
        const compact = value => value.replace(/\s+/g,' ').trim()
        actionItems[i]={...a,sourceQuote:quote,desc:a.desc===compact(a.sourceQuote||'')?compact(quote):a.desc,updatedAt:nowIso()}
      }
      return {...m,annotations,followUps,actionItems,record:{...m.record,html:el.innerHTML,plainText:el.innerText || '',updatedAt:nowIso()}}
    })
  }, [editorRef, updateMeeting])

  useLayoutEffect(() => {
    const el = editorRef.current
    if (!el) return
    if (!meeting.record.html && meeting.record.plainText) el.textContent = meeting.record.plainText
    else if (el.innerHTML !== (meeting.record.html || '')) el.innerHTML = sanitizeRecordHtml(meeting.record.html)
    previousText.current = el.textContent || ''
    // Keep the browser selection when the editor is active.
  }, [meeting.id, meeting.record.html, meeting.record.plainText, editorRef])

  useEffect(() => () => {
    for (const type of Object.keys(ANN_META)) globalThis.CSS?.highlights?.delete('mw-' + type)
  }, [])
  useEditorCaret(meeting.id + '.record.caret', editorRef)
  useReadingPosition(meeting.id + '.record', editorRef, !previewing)
  useLayoutEffect(() => {
    if (!previewing) return
    const preview = previewRef.current
    setMissing(buildRecordPreview(editorRef.current, preview, JSON.parse(hiddenMarks)))
    preview.focus({ preventScroll: true })
    selectRecordPreview(preview)
  }, [previewing, hiddenMarks, meeting.record.html, meeting.record.plainText, editorRef])

  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    let timer = 0
    const paint = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => applyAnnotationHighlights(el, annotationsRef.current), 80)
    }
    paint()
    return () => clearTimeout(timer)
  }, [meeting.record.html, annotations, editorRef])

  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    const onSelection = () => {
      const sel = window.getSelection()
      if (el.contains(sel?.anchorNode)) {
        const next = { block: document.queryCommandValue('formatBlock').toLowerCase() }
        for (const command of ['bold', 'insertOrderedList', 'insertUnorderedList']) next[command] = document.queryCommandState(command)
        setFormat(prev => Object.keys(next).every(k => next[k] === prev[k]) ? prev : next)
      }
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) { setSelection(null); return }
      const range = sel.getRangeAt(0)
      if (!el.contains(range.commonAncestorContainer)) { setSelection(null); return }
      const quote = range.toString()
      if (!quote.trim()) { setSelection(null); return }
      const before = document.createRange()
      before.selectNodeContents(el)
      try { before.setEnd(range.startContainer, range.startOffset) } catch { setSelection(null); return }
      const start = before.toString().length
      const rect = range.getBoundingClientRect()
      const bounds = el.getBoundingClientRect()
      if (rect.bottom < bounds.top || rect.top > bounds.bottom) { setSelection(null); return }
      setSelection({
        quote, start, end: start + quote.length,
        left: Math.max(bounds.left + 4, Math.min(bounds.right - 368, rect.left)),
        top: Math.max(8, rect.top - 44),
      })
    }
    document.addEventListener('selectionchange', onSelection)
    el.addEventListener('scroll', onSelection)
    return () => {
      document.removeEventListener('selectionchange', onSelection)
      el.removeEventListener('scroll', onSelection)
    }
  }, [meeting.id, editorRef])

  function chooseAnnotation(type) {
    const current = selectionRef.current
    if (!current || !current.quote.trim()) { notify?.('请先在会议记录中选中一段文字'); return }
    onAnnotate(type, current)
    window.getSelection()?.removeAllRanges()
    setSelection(null)
  }

  function onKeyDown(event) {
    const digit = event.code?.match(/^Digit([0-9])$/)?.[1] || event.key
    if (event.altKey && !event.ctrlKey && !event.metaKey) {
      const type = Object.keys(ANN_META).find(k => ANN_META[k].key === digit)
      if (type && selectionRef.current) { event.preventDefault(); chooseAnnotation(type) }
    }
  }

  function cmd(command, value = null) {
    const el = editorRef.current
    if (!el) return
    el.focus()
    try { document.execCommand(command, false, value) } catch {}
    emit()
  }
  function block(tag) {
    const el = editorRef.current
    if (!el) return
    el.focus()
    try { document.execCommand('formatBlock', false, tag) } catch {}
    emit()
  }
  function onPaste(event) {
    const text = event.clipboardData?.getData('text/plain')
    if (text === undefined) return
    event.preventDefault()
    try { document.execCommand('insertText', false, text) } catch {}
    emit()
  }
  // Keep the match separate from the browser selection while typing a replacement.
  useLayoutEffect(() => {
    matchRef.current = null
    setMatchLabel('')
    if (findOpen && findText && resumeAt.current != null) doFind(1, resumeAt.current)
    resumeAt.current = null
    return () => globalThis.CSS?.highlights?.delete('mw-search')
  }, [findOpen, findText, meeting.record.html])
  function doFind(direction = 1, from = null) {
    const el = editorRef.current
    if (!el || !findText) return
    const text = el.textContent
    const offsets = []
    for (let i = text.indexOf(findText); i >= 0; i = text.indexOf(findText, i + findText.length)) offsets.push(i)
    if (!offsets.length) { setMatchLabel('无匹配'); return }
    const previous = matchRef.current?.index ?? (direction === 1 ? -1 : 0)
    const index = from == null ? (previous + direction + offsets.length) % offsets.length :
      Math.max(0, offsets.findIndex(offset => offset >= from))
    const start = offsets[index]
    const range = textOffsetRange(el, start, start + findText.length)
    if (!range) return
    matchRef.current = { index, range, start }
    setMatchLabel(`${index + 1} / ${offsets.length}`)
    if (globalThis.CSS?.highlights) {
      const highlight = new Highlight(range)
      highlight.priority = 2
      CSS.highlights.set('mw-search', highlight)
    }
    else { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range) }
    const rect = range.getBoundingClientRect()
    el.scrollTop += (rect.top - el.getBoundingClientRect().top) / (zoom / 100) - el.clientHeight / 2
  }
  function doReplace() {
    const el = editorRef.current
    const range = matchRef.current?.range
    if (!range || !el.contains(range.commonAncestorContainer) || range.toString() !== findText) { doFind(); return }
    el.focus()
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(range)
    if (replaceText === findText) { doFind(); return }
    resumeAt.current = matchRef.current.start + replaceText.length
    if (!document.execCommand('insertText', false, replaceText)) {
      resumeAt.current = null
      notify?.('替换失败，请重新选择文字。', 'error')
      return
    }
    emit()
  }
  function clearFormat() {
    cmd('removeFormat')
    block('p')
  }
  function highlightSelection() {
    const el = editorRef.current
    if (!el) return
    el.focus()
    try {
      document.execCommand('hiliteColor', false, '#fff0a8')
      // Keep highlighted text readable in DSH dark mode as well as light mode.
      document.execCommand('foreColor', false, '#0f1115')
    } catch {}
    emit()
  }

  function tool(icon, label, command, action) {
    return Btn({ type: 'button', className: 'mw-toolbtn', title: label, 'aria-label': label,
      'aria-pressed': format[command], onClick: action || (() => cmd(command)) },
      icon === 'bold' ? h('b', null, 'B') : h(Icon, { name: icon, size: 16 }))
  }
  const divider = () => Span({ className: 'mw-toolsep' })
  return D({ className: 'mw-editor-wrap', onKeyDown: searchKeys },
    D({ className: 'mw-toolbar', role: 'group', 'aria-label': '记录工具',
      onMouseDown: e => { if (e.target.closest('button')) e.preventDefault() } },
      previewing ? D({ className: 'mw-format-tools mw-small', role: 'status' },
        missing ? `有 ${missing} 处「不相关」标注无法定位，复制前请核对` : '已隐藏「不相关」内容 · 只读，可复制') :
      D({ className: 'mw-format-tools' },
        tool('undo', '撤销', 'undo'), tool('redo', '重做', 'redo'), divider(),
        ...['p', 'h1', 'h2', 'h3'].map((tag, i) => Btn({ type: 'button', key: tag, className: 'mw-toolbtn',
          'aria-pressed': format.block === tag, onClick: () => block(tag), title: i ? i + ' 级标题' : '正文' }, i ? 'H' + i : '正文')),
        divider(), tool('bold', '加粗', 'bold'), tool('marker', '高亮文字', null, highlightSelection),
        tool('clear', '清除格式', null, clearFormat), divider(),
        tool('ordered', '有序列表', 'insertOrderedList'), tool('list', '无序列表', 'insertUnorderedList'),
        tool('outdent', '减少缩进', 'outdent'), tool('indent', '增加缩进', 'indent')),
      D({ className: 'mw-record-tools' },
        h(IconButton, { icon: previewing ? 'eye' : 'eyeOff', title: previewing ? '显示全部内容' : '隐藏不相关内容',
          onClick: () => {
            window.getSelection()?.removeAllRanges()
            setSelection(null)
            setFindOpen(false)
            setPreviewId(previewing ? null : meeting.id)
          } }),
        h(IconButton, { icon: 'search', title: '查找与替换', disabled: previewing, onClick: () => findOpen ? closeSearch() : setFindOpen(true) }), tools)),
    jump && !findOpen && !previewing && h(RecordMatches, { jump, meeting, editorRef, zoom, onClose: () => setJump(null) }),
    findOpen && D({ className: 'mw-find' },
      Inp({ ref: searchRef, type: 'search', autoFocus: true, className: 'mw-input', value: findText, placeholder: '查找', 'aria-label': '查找内容',
        onChange: e => setFindText(e.target.value), onKeyDown: e => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); doFind(e.shiftKey ? -1 : 1) }
        } }),
      Span({ role: 'status', className: 'mw-small mw-muted' }, matchLabel),
      h(IconButton, { icon: 'chevronUp', title: '上一个', disabled: !findText, onClick: () => doFind(-1) }),
      h(IconButton, { icon: 'chevronDown', title: '下一个', disabled: !findText, onClick: () => doFind() }),
      Inp({ className: 'mw-input', value: replaceText, placeholder: '替换为', 'aria-label': '替换为', onChange: e => setReplaceText(e.target.value),
        onKeyDown: e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) doReplace() } }),
      h(Button, { size: 'sm', disabled: !findText, onClick: doReplace }, '替换当前'),
      h(IconButton, { icon: 'close', title: '关闭查找', onClick: closeSearch })),
    h('div', {
      key: 'editor', ref: editorRef, className: 'mw-editor', contentEditable: true, suppressContentEditableWarning: true,
      hidden: previewing, style: { zoom: zoom / 100 },
      role: 'textbox', 'aria-multiline': 'true', 'aria-label': '原始会议记录',
      'data-placeholder': '开始记录…选中文字可标记行动、跟进、重点或不相关。',
      onInput: emit, onPaste, onKeyDown, onDrop: event => event.preventDefault(),
    }),
    previewing && D({ key: 'preview', ref: previewRef, className: 'mw-editor', tabIndex: 0,
      role: 'textbox', 'aria-readonly': true, 'aria-label': '筛选后的会议记录',
      'data-placeholder': '没有可复制的内容', style: { userSelect: 'text', zoom: zoom / 100 },
      onKeyDown: e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
          e.preventDefault()
          selectRecordPreview(e.currentTarget)
        }
      } }),
    footer,
    selection && !previewing && !findOpen ? D({ key: 'selbar', className: 'mw-selection-bar', style: { left: selection.left, top: selection.top }, role: 'toolbar', 'aria-label': '快速标注' }, [
      ...Object.entries(ANN_META).map(([type, meta]) => h('button', {
        key: type, type: 'button', className: 'mw-annbtn', title: `${meta.label}（Alt/Option+${meta.key}）`,
        onMouseDown: e => e.preventDefault(), onClick: () => chooseAnnotation(type),
      }, [h('span', { key: 'd', className: `mw-dot ${meta.tone}` }), meta.short])),
      Btn({ key: 'lookup', type: 'button', className: 'mw-annbtn mw-lookup-trigger',
        onMouseDown: e => e.preventDefault(), onClick: () => {
          onLookup(window.getSelection()?.toString().trim() || selection.quote)
          setSelection(null)
        } }, h(Icon, { name: 'search', size: 13 }), '查历史'),
    ]) : null,
  )
}

function RecordWorkspace({ recordJump, meetingSwitch, onCheckpoint, meeting, workspace, showAnnotations, updateMeeting, saveState, lastSavedAt, saveError, onSaveNow, onSwitchTab, notify, onFlush }) {
  const editorRef = useRef(null)
  const shell = useRef(null)
  const width = usePanelWidth(shell)
  const narrow = width < 800
  const [sideTab, setSideTab] = useViewSetting('record.tab', 'actions')
  const [sideChoice, setSideChoice] = useViewSetting('record.side', null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const lookup = useHistoryLookup()
  const sideOpen = !lookup.open && (narrow ? drawerOpen : (sideChoice ?? width >= 980))
  const setSideOpen = narrow ? setDrawerOpen : setSideChoice
  const [rightWidth, setRightWidth] = useViewSetting('record.width', () => {
    try { return Number(localStorage.getItem('mw.rightWidth')) || 360 } catch { return 360 }
  })
  const sideScroll = useRef(null)
  const [drag, setDrag] = useState(null)
  const [focusMode, setFocusMode] = useViewSetting('record.focus', false)
  const [zoom, setZoom] = useViewSetting('zoom.record', 100)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [previewVersion, setPreviewVersion] = useState(null)
  useReadingPosition(meeting.id + '.record.scroll.' + sideTab, sideScroll, sideOpen && !focusMode)
  useFieldPosition(meeting.id + '.record.field', shell, width > 0)
  useLayoutEffect(() => {
    if (!showAnnotations) return
    setFocusMode(false)
    setSideTab('annotations')
    setSideChoice(true)
    setDrawerOpen(true)
  }, [showAnnotations])
  useEffect(() => {
    if (!drag) return
    const move = event => {
      const dx = event.clientX - drag.startX
      if (drag.side === 'right') setRightWidth(Math.max(260, Math.min(560, drag.startWidth - dx)))
    }
    const up = () => setDrag(null)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up, { once: true })
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
  }, [drag])
  useEffect(() => {
    if (!focusMode) return
    const onKey = e => { if (e.key === 'Escape' && !e.isComposing && !historyOpen) setFocusMode(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [focusMode, historyOpen])

  function annotate(type, selection) {
    const quote = String(selection.quote || '')
    if (!quote.trim()) return
    const now = nowIso()
    const ann = { id: uid('annotation'), type, quote, start: selection.start || 0, end: selection.end || 0, status: 'pending', createdAt: now, updatedAt: now }
    let message = ''
    updateMeeting(m => {
      const annotations = [...m.annotations, ann]
      let actionItems = type === 'action' ? [...m.actionItems] : m.actionItems
      let followUps = [...m.followUps]
      if (type === 'action') {
        actionItems.push({ id: uid('action'), desc: quote.replace(/\s+/g, ' ').trim(), plan: '', standard: '', deadline: '', owner: '', department: '', sourceAnnotationId: ann.id, sourceQuote: quote, order: actionItems.length, createdAt: now, updatedAt: now })
        message = '已加入行动事项，可在事项面板补充详情。'
      } else if (type === 'followup') {
        followUps.push({ id: uid('followup'), title: quote.trim(), meetingId: m.id, sourceAnnotationId: ann.id, completed: false })
        message = '已加入个人跟进事项。'
      } else message = `已标记为${ANN_META[type].label}。`
      return { ...m, annotations, actionItems, followUps }
    })
    if (type === 'action') setSideTab('actions')
    if (type === 'followup') setSideTab('followups')
    if (type === 'highlight' || type === 'irrelevant') setSideTab('annotations')
    if (!focusMode && !narrow) setSideOpen(true)
    notify?.(message)
  }

  function locateQuote(quote, hint) {
    const el = editorRef.current
    if (el?.hidden) { notify?.('请先点击「显示全部内容」再定位原文。'); return }
    const found = locateTextQuote(el, quote, hint || 0)
    if (!found) { notify?.('未在当前原文中定位到这段文字，可能已被修改或删除。关联事项仍然保留。'); return }
    if (narrow) setSideOpen(false)
    el.focus()
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(found.range)
    try { found.range.startContainer.parentElement?.scrollIntoView({ block: 'center', behavior: 'smooth' }) } catch {}
  }

  function saveRecordVersion(label = '') {
    const now = nowIso()
    updateMeeting(m => ({
      ...m,
      record: { ...m.record, versions: [...m.record.versions, {
        id: uid('record-version'), at: now, kind: 'manual', label: label || `手动保存 ${fmtDateTime(now)}`,
        html: m.record.html, plainText: m.record.plainText, chars: (m.record.plainText || '').length,
      }] },
    }))
    notify?.('已保存会议记录版本，可在「历史版本」中查看和恢复。')
  }

  async function restoreVersion(version) {
    if (!window.confirm(`恢复到 ${fmtDateTime(version.at)} 的会议记录版本？\n当前记录会先保存为一个历史版本，不会丢失。`)) return
    if (!await onCheckpoint(meeting, 'restore')) return
    const now = nowIso()
    updateMeeting(m => ({
      ...m,
      record: {
        ...m.record, html: version.html || '', plainText: version.plainText || '', updatedAt: now, saveRevision: (m.record.saveRevision || 0) + 1,
        versions: [...m.record.versions, { id: uid('record-version'), at: now, kind: 'restore', label: '恢复版本前自动保存', html: m.record.html, plainText: m.record.plainText, chars: (m.record.plainText || '').length }],
      },
      status: m.status === 'upcoming' ? 'recording' : m.status,
    }))
    setHistoryOpen(false); setPreviewVersion(null)
    notify?.('已恢复历史版本，当前记录也已保留为历史版本。')
  }

  const charCount = (meeting.record.plainText || '').length
  const saveMeta = saveState === 'saving' ? '正在保存…' : saveState === 'error' ? '保存失败，点击重试' : (lastSavedAt ? `已保存 ${fmtDateTime(lastSavedAt).slice(11)}` : '已保存')

  const tools = h(Fragment, null,
    h(IconButton, { icon: 'clock', title: '历史版本', onClick: () => setHistoryOpen(true) }),
    !focusMode && h(IconButton, { icon: 'expand', title: '专注记录', onClick: () => setFocusMode(true) }),
    !focusMode && Btn({ type: 'button', className: 'mw-toolbtn', 'aria-pressed': sideOpen,
      onClick: () => { lookup.close(); setSideOpen(!sideOpen) }, title: '事项面板' }, h(Icon, { name: 'panel' }), '事项'))
  const footer = D({ className: 'mw-editor-footer' },
    Span(null, charCount + ' 字'), Span({ className: 'mw-shortcuts' }, 'Alt / ⌥ + 1 行动 · 2 跟进 · 3 重点 · 4 不相关'),
    Span({ className: 'mw-grow' }),
    h(ViewZoom, { label: '会议记录', value: zoom, onChange: setZoom }),
    h(Button, { size: 'sm', tone: 'ghost', onClick: () => onSwitchTab('minutes') }, '整理纪要', h(Icon, { name: 'chevronRight' })))
  const center = D({ key: 'center', className: 'mw-center' },
    h(RichEditor, { recordJump, onLookup: lookup.show, meeting, updateMeeting, editorRef, annotations: meeting.annotations, onAnnotate: annotate, notify, tools, footer, zoom }))
  const panelWidth = narrow ? Math.min(width, 380) : Math.max(260, Math.min(rightWidth, width - 500))
  const side = sideOpen && !focusMode ? [
    narrow ? Btn({ key: 'mask', className: 'mw-drawer-mask', 'aria-label': '关闭事项面板', onClick: () => setSideOpen(false) }) :
    D({ key: 'resz', className: `mw-resizer ${drag?.side === 'right' ? 'mw-dragging' : ''}`, style: { width: 4 }, onPointerDown: e => { e.preventDefault(); setDrag({ side: 'right', startX: e.clientX, startWidth: panelWidth }) } }),
    D({ key: 'side', className: 'mw-side', style: { width: panelWidth } }, [
      D({ key: 'head', className: 'mw-side-head' }, [
        D({ key: 'tabs', className: 'mw-side-tabs' }, [
          ['actions', `行动事项 ${meeting.actionItems.length}`], ['followups', `需跟进 ${meeting.followUps.filter(f => !f.completed).length}`], ['annotations', `标注 ${meeting.annotations.length}`],
        ].map(([id, label]) => h('button', { key: id, type: 'button', 'aria-pressed': sideTab === id, className: `mw-side-tab ${sideTab === id ? 'mw-on' : ''}`, onClick: () => setSideTab(id) }, label))),
        h(IconButton, { key: 'x', icon: 'close', title: '收起事项面板', onClick: () => setSideOpen(false) }),
      ]),
      D({ key: 'scroll', ref: sideScroll, className: 'mw-side-scroll' }, [
        sideTab === 'actions' ? h(ActionItemsEditor, { meeting, updateMeeting, workspace, onLocate: locateQuote, notify, onFlush }) : null,
        sideTab === 'followups' ? h(MeetingFollowUpsTab, { key: 'fl', meeting, updateMeeting, compact: true }) : null,
        sideTab === 'annotations' ? h(AnnotationsPanel, { meeting, updateMeeting, onLocate: locateQuote, notify }) : null,
      ]),
      D({ key: 'foot', className: 'mw-side-foot' }, [
        sideTab === 'actions' ? h('span', { key: 'h', className: 'mw-xs mw-muted' }, '行动事项只用于正式纪要，不设进度或完成状态。') : null,
        h('span', { key: 'sp', className: 'mw-grow' }),
        sideTab !== 'annotations' ? h(Button, { key: 'all', size: 'sm', tone: 'ghost', onClick: () => onSwitchTab && onSwitchTab(sideTab === 'followups' ? 'followups' : 'actions') }, '展开全部') : null,
      ]),
    ]),
  ] : []

  const gridCols = sideOpen && !focusMode && !narrow ? `minmax(0, 1fr) 4px ${panelWidth}px` : 'minmax(0, 1fr)'

  const historyModal = historyOpen === 'auto' ? h(SnapshotHistory, {
    meeting, section:'record', updateMeeting, onCheckpoint, notify,
    onBack:()=>setHistoryOpen(true), onClose:()=>{ setHistoryOpen(false); setPreviewVersion(null) },
  }) : historyOpen ? h(Modal, {
    title: '会议记录历史版本', width: 880, onClose: () => { setHistoryOpen(false); setPreviewVersion(null) },
    footer: [
      h(Button, { key:'auto', onClick:()=>setHistoryOpen('auto') }, '自动快照'),
      h(Button, { key: 'save', onClick: () => { saveRecordVersion(); } }, '保存当前为历史版本'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      previewVersion ? h(Button, { key: 'restore', tone: 'primary', onClick: () => restoreVersion(previewVersion) }, '恢复此版本') : null,
    ],
  }, [
    D({ key: 'g', className: 'mw-grid2', style: { gridTemplateColumns: 'minmax(230px,.8fr) minmax(0,1.2fr)' } }, [
      D({ key: 'list', className: 'mw-panel', style: { maxHeight: 420, overflow: 'auto' } }, (meeting.record.versions || []).length ? [...meeting.record.versions].reverse().map(v => D({ key: v.id, className: 'mw-list-row', style: { cursor: 'pointer', background: previewVersion?.id === v.id ? 'var(--dsw-alias-bg-layer-2)' : undefined }, onClick: () => setPreviewVersion(v) }, [
        h(Icon, { key: 'i', name: 'clock', size: 13 }),
        D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-sub', style: { color: 'var(--dsw-alias-label-primary)' } }, fmtDateTime(v.at)), D({ key: 's', className: 'mw-list-sub' }, `${v.kind === 'restore' ? '恢复前自动保存' : v.kind || '手动'} · ${v.chars || (v.plainText || '').length} 字${v.label ? ' · ' + v.label : ''}`)]),
      ])) : h('div', { key: 'e', className: 'mw-empty-inline', style: { padding: 16 } }, '尚无历史版本。点击“保存当前为历史版本”即可建立第一个版本。')),
      D({ key: 'prev', className: 'mw-panel mw-panel-pad', style: { maxHeight: 420, overflow: 'auto' } }, previewVersion ? h('pre', { className: 'mw-pre' }, previewVersion.plainText || plainFromHtml(previewVersion.html)) : h('div', { className: 'mw-empty-inline' }, '选择左侧版本查看内容。恢复前的当前内容会自动另存，不会丢失。')),
    ]),
  ]) : null

  return D({ ref: shell, className: focusMode ? 'mw-focus-root' : 'mw-record-shell' }, [
      focusMode && D({ key: 'fh', className: 'mw-row mw-focus-head', style: { padding: '8px 14px', borderBottom: '1px solid var(--dsw-alias-border-l1)', background: 'var(--dsw-alias-bg-layer-1)' } }, [
        meetingSwitch,
        h('strong', { key: 't' }, meeting.title || '会议记录'),
        h('span', { key: 's', className: 'mw-xs mw-muted' }, `${fmtDateCN(meeting.date, true)} · ${fmtTimeLabel(meeting)}`),
        h('span', { key: 'sp', className: 'mw-grow' }),
        h('span', { key: 'sv', className: `mw-save-state ${saveState === 'error' ? 'error' : saveState === 'saving' ? 'saving' : ''}` }, [h('span', { key: 'd', className: 'mw-save-dot' }), saveMeta]),
        h(Button, { key: 'exit', size: 'sm', onClick: () => setFocusMode(false), title: '退出专注记录模式（Esc）' }, '退出专注记录'),
      ]),
      focusMode && saveState === 'error' ? h(Notice, { key: 'ferr', tone: 'error', style: { margin: '8px 14px 0', flex: '0 0 auto' } }, [
        h('div', { key: 'm' }, saveError || '保存失败，内容仍在本机草稿中。'),
        D({ key: 'b', className: 'mw-row', style: { marginTop: 5 } }, [
          h(Button, { key: 'retry', size: 'sm', tone: 'primary', onClick: onSaveNow }, '重试保存'),
        ]),
      ]) : null,
    D({ key: 'body', className: 'mw-record-body', style: { gridTemplateColumns: gridCols } }, [center, ...side, lookup.panel({ meetingId: meeting.id, title: meeting.minutes.data?.会议名称 || meeting.title, date: meeting.date }, notify)]),
    historyModal,
  ])
}


/* ---- 58-source.js ---- */
const RECORD_PREVIEW_TAGS = new Set([
  'div', 'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote',
  'ol', 'ul', 'li', 'span', 'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'mark',
])

function recordPreviewContent(html) {
  if (!html) return null
  const template = document.createElement('template')
  template.innerHTML = sanitizeRecordHtml(html)
  let hasText = false

  function renderNode(node, key) {
    if (node.nodeType === 3) {
      if (node.textContent.trim()) hasText = true
      return node.textContent
    }
    if (node.nodeType !== 1 || node.namespaceURI !== 'http://www.w3.org/1999/xhtml') return null
    const tag = node.localName
    if (['script', 'style', 'iframe', 'object'].includes(tag)) return null
    if (tag === 'br') return h('br', { key })

    const children = Array.from(node.childNodes, renderNode)
    if (!RECORD_PREVIEW_TAGS.has(tag) && tag !== 'font') return h(Fragment, { key }, children)

    // Copy only formatting properties. The parsed markup itself stays inert.
    const style = {
      color: node.style.color || (tag === 'font' ? node.getAttribute('color') || '' : ''),
      backgroundColor: node.style.backgroundColor,
      fontWeight: node.style.fontWeight,
      fontStyle: node.style.fontStyle,
      textDecorationLine: node.style.textDecorationLine,
    }
    const start = tag === 'ol' && /^-?\d+$/.test(node.getAttribute('start')) ? Number(node.getAttribute('start')) : undefined
    return h(tag === 'font' ? 'span' : tag, { key, style, start }, children)
  }

  const content = Array.from(template.content.childNodes, renderNode)
  return hasText ? content : null
}

// Work on a disposable copy of the sanitized preview. A hit can span inline styles.
function markSourceMatches(root, query) {
  if (!query) return []
  const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
  const hits = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes = []
  let text = '', previousBlock
  for (let node; (node = walker.nextNode());) {
    const block = node.parentElement.closest('p,div,li,blockquote,h1,h2,h3,h4,h5,h6')
    if (previousBlock !== block || node.previousSibling?.nodeName === 'BR') text += '\n'
    previousBlock = block
    nodes.push({ node, start: text.length })
    text += node.data
  }
  // Record offsets before changing the DOM, then split each affected node just once.
  let index = 0
  for (const match of text.matchAll(pattern)) {
    const end = match.index + match[0].length
    const parts = []
    while (index < nodes.length && nodes[index].start < end) {
      const entry = nodes[index]
      const left = Math.max(0, match.index - entry.start)
      const right = Math.min(entry.node.length, end - entry.start)
      if (right > left) {
        const mark = document.createElement('mark')
        mark.className = 'mw-match'
        mark.textContent = entry.node.data.slice(left, right)
        parts.push(mark)
        entry.output ??= document.createDocumentFragment()
        entry.output.append(entry.node.data.slice(entry.offset || 0, left), mark)
        entry.offset = right
      }
      if (right < entry.node.length) break
      index++
    }
    if (parts.length) hits.push(parts)
  }
  for (const { node, output, offset } of nodes) {
    if (output) node.replaceWith(output, node.data.slice(offset))
  }
  return hits
}

function SourcePanel({ meeting, open, paneWidth, close, edit }) {
  const { id, record, annotations } = meeting
  const [zoom, setZoom] = useViewSetting('zoom.source', 100)
  const [filtered, setFiltered] = useViewSetting('source.filtered', false)
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  const [current, setCurrent] = useState(0)
  const [total, setTotal] = useState(0)
  const [missing, setMissing] = useState(0)
  const original = useRef(null)
  const content = useRef(null)
  const panel = useRef(null)
  const hits = useRef([])
  const preview = useMemo(() => recordPreviewContent(record.html), [record.html])
  const irrelevant = annotations.filter(a => a.type === 'irrelevant')
  const marks = JSON.stringify(irrelevant.map(({ quote, start, orphaned }) => ({ quote, start, orphaned })))
  const clean = useRef(null)
  const keyword = query.trim()
  useLayoutEffect(() => {
    clean.current = document.createElement('div')
    setMissing(buildRecordPreview(original.current, clean.current, filtered ? JSON.parse(marks) : []))
  }, [filtered, marks, record.html, record.plainText])
  useLayoutEffect(() => {
    const el = content.current
    const copy = clean.current.cloneNode(true)
    hits.current = markSourceMatches(copy, keyword)
    if (!copy.textContent.trim()) copy.textContent = filtered ? '没有可显示的内容' : '原始会议记录为空'
    el.replaceChildren(...copy.childNodes)
    setTotal(hits.current.length)
    setCurrent(0)
  }, [keyword, filtered, marks, record.html, record.plainText])
  useReadingPosition(id + '.source.' + filtered, panel, open)
  useLayoutEffect(() => {
    const parts = hits.current[current]
    if (!parts) return
    for (const mark of parts) mark.classList.add('mw-current')
    centerMatch(parts[0])
    return () => parts.forEach(mark => mark.classList.remove('mw-current'))
  }, [current, total, keyword, filtered, marks, record.html, record.plainText])
  function centerMatch(mark) {
    const box = panel.current
    const top = box.getBoundingClientRect().top
    box.scrollTop += mark.getBoundingClientRect().top - (top + box.getBoundingClientRect().bottom) / 2
  }
  function jump(step) {
    if (total === 1) centerMatch(hits.current[0][0])
    else if (total) setCurrent(i => (i + total + step) % total)
  }
  return D({ className: 'mw-source' + (paneWidth ? ' mw-source-split' : ''),
    style: { width: paneWidth, display: open ? undefined : 'none' } },
    D({ className: 'mw-source-title' },
      D({ className: 'mw-row' }, h('strong', { className: 'mw-grow' }, '原始记录'),
        Btn({ type:'button', className:'mw-iconbtn', title:'搜索原文', 'aria-label':'搜索原文', 'aria-expanded': searching,
          onClick: () => { setSearching(!searching); setQuery('') } }, h(Icon, {name:'search'})),
        Btn({ type:'button', className:'mw-iconbtn', 'aria-pressed': filtered,
          title: filtered ? '显示全部内容' : '隐藏不相关内容', 'aria-label': filtered ? '显示全部内容' : '隐藏不相关内容',
          onClick: () => setFiltered(v => !v) }, h(Icon, {name:filtered ? 'eye' : 'eyeOff'})),
        h(IconButton, { icon: 'edit', title: '编辑原始记录', onClick: edit }),
        h(IconButton, { icon: 'close', title: '收起原始记录', onClick: close })),
      searching && D({ className: 'mw-row mw-source-search' },
        Inp({ autoFocus:true, type: 'search', className: 'mw-input', placeholder: '搜索原文', 'aria-label': '搜索原文',
          value: query, onChange: e => setQuery(e.target.value), onKeyDown: e => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Enter') { e.preventDefault(); jump(e.shiftKey ? -1 : 1) }
            if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (query) setQuery(''); else setSearching(false) }
          } }),
        keyword && Span({ className: 'mw-xs', role: 'status' }, total ? (current + 1) + '/' + total : '0/0'),
        h(IconButton, { icon: 'chevronUp', title: '上一处', disabled: !total, onClick: () => jump(-1) }),
        h(IconButton, { icon: 'chevronDown', title: '下一处', disabled: !total, onClick: () => jump(1) })),
      missing > 0 && Span({ className: 'mw-xs' }, missing + ' 处不相关标注无法定位')),
    D({ ref: panel, className:'mw-source-scroll mw-scroll' },
      D({ ref: original, hidden: true }, preview || record.plainText),
      D({ ref: content, className: 'mw-source-content', style: { zoom: zoom / 100 } }),
      !filtered && irrelevant.length > 0 && D({ className: 'mw-section' },
        D({ className: 'mw-section-title' }, '不相关标注'),
        ...irrelevant.map(a => D({ key: a.id, className: 'mw-small' }, clipText(a.quote, 100))),
        D({ className: 'mw-xs mw-muted' }, '生成纪要时会排除「不相关」的原文。若这类标注无法唯一定位，请在会议记录中核对。'))),
    D({ className:'mw-editor-footer' },
      Span({className:'mw-grow'}, (record.plainText || '').length + ' 字 · ' + annotations.length + ' 条标注 · ' + meeting.actionItems.length + ' 条行动事项'),
      h(ViewZoom, { label:'原始记录', value:zoom, onChange:setZoom })))
}


/* ---- 59-resolutions.js ---- */
function resolutionPreview(body) {
  return D({ className: 'mw-body-prose' }, resolutionBlocks(body).map(({level, runs}, i) =>
    h(level ? 'h' + level : 'p', { key:i }, runs.map(({value,bold}, j) =>
      bold ? h('strong', {key:j}, value) : value))))
}

function renderResolutionEditor(root, body) {
  const nodes = resolutionBlocks(body).map(({level, runs}) => {
    const block = document.createElement(level ? 'h' + level : 'p')
    for (const {value,bold} of runs) {
      const run = document.createTextNode(value)
      if (bold) block.appendChild(document.createElement('b')).append(run)
      else block.append(run)
    }
    if (!runs.length) block.append(document.createElement('br'))
    return block
  })
  root.replaceChildren(...nodes)
}

// Only read text, headings, paragraph breaks and bold from the editing surface.
function readResolutionEditor(root) {
  const lines = []
  let line = null
  function flush() {
    if (line !== null) lines.push(line)
    line = null
  }
  function visit(node, bold = false) {
    if (node.nodeType === 3) {
      if (node.data) line = (line ?? '') + (bold ? '**' + node.data + '**' : node.data)
      return
    }
    const tag = node.nodeName
    if (tag === 'BR') {
      if (node.nextSibling) { line ??= ''; flush() }
      return
    }
    const block = /^(P|DIV|H[1-3]|LI)$/.test(tag)
    if (block) {
      flush()
      line = tag.startsWith('H') ? '#'.repeat(Number(tag[1])) + ' ' : ''
    }
    const weight = node.style?.fontWeight
    const strong = weight ? weight === 'bold' || Number(weight) >= 600 : bold || tag === 'B' || tag === 'STRONG'
    for (const child of node.childNodes) visit(child, strong)
    if (block) flush()
  }
  for (const child of root.childNodes) visit(child)
  flush()
  return lines.join('\n')
}

// Mark boundaries on a detached copy so opening the dialog leaves undo and IME untouched.
function selectedResolution(root, range) {
  const copy = root.cloneNode(true)
  function locate(node) {
    if (node === root) return copy
    const parent = node.parentNode
    return locate(parent).childNodes[Array.prototype.indexOf.call(parent.childNodes, node)]
  }
  const selected = document.createRange()
  selected.setStart(locate(range.startContainer), range.startOffset)
  selected.setEnd(locate(range.endContainer), range.endOffset)
  const start = '\uE000', end = '\uE001'
  if (root.textContent.includes(start) || root.textContent.includes(end)) return null
  for (const marker of [end, start]) {
    const edge = selected.cloneRange()
    edge.collapse(marker === start)
    if (edge.startContainer === copy) {
      const offset = edge.startOffset
      const node = copy.childNodes[marker === start ? offset : offset - 1]
      if (node?.nodeType === 1) {
        edge.selectNodeContents(node)
        edge.collapse(marker === start)
      }
    }
    edge.insertNode(document.createTextNode(marker))
  }
  // Keep formatting when editing a few words within a bold run.
  copy.normalize()
  const marked = readResolutionEditor(copy)
    .replace(/^(#{1,3} )\uE000/gm, start + '$1')
    .replace(/\*\*\uE000/g, start + '**').replace(/\uE001\*\*/g, '**' + end)
  const [before, part] = marked.split(start)
  const [text, after] = part.split(end)
  return {before,text,after}
}

function ResolutionEditor({onLookup, meetingSwitch, meetingTitle, meetingId, body, onChange, onRewrite, notify, focused, setFocused, sourceOpen, toggleSource}) {
  const editor = useRef(null)
  const paperRef = useRef(null)
  const [zoom, setZoom] = useViewSetting('zoom.resolution', 100)
  const previous = useRef(null)
  const [active, setActive] = useState({})
  const savedScroll = useRef(null)

  function toggleFocus() {
    if (!focused) savedScroll.current = editor.current.closest('.mw-draft-scroll').scrollTop
    setFocused(!focused)
  }

  useLayoutEffect(() => {
    if (savedScroll.current === null) return
    const paper = editor.current.parentElement
    const scroller = focused ? paper : paper.closest('.mw-draft-scroll')
    if (!focused) {
      scroller.scrollTop = savedScroll.current
      savedScroll.current = null
    }
    editor.current.focus({ preventScroll: true })
    const range = selection()
    if (!range) return
    const caret = range.getBoundingClientRect()
    const viewport = scroller.getBoundingClientRect()
    const top = viewport.top + (focused ? 0 : paper.previousElementSibling.offsetHeight)
    if (caret.height && (caret.bottom < top || caret.top > viewport.bottom)) {
      scroller.scrollTop += caret.top - (top + viewport.bottom) / 2
    }
  }, [focused])
  const count = useMemo(() => resolutionBlocks(body).reduce(
    (sum, block) => sum + block.plain.replace(/\s/g, '').length, 0), [body])

  function selectedBlocks(range) {
    if (range.collapsed) {
      const start = range.startContainer
      const element = start.nodeType === 3 ? start.parentElement : start
      const block = element.closest('h1,h2,h3,p,div')
      return block && block !== editor.current ? [block] : []
    }
    return Array.from(editor.current.children).filter(node => range.intersectsNode(node))
  }

  function updateTools() {
    const range = selection()
    if (!range) {
      setActive(current => current.block ? {} : current)
      return
    }
    const blocks = selectedBlocks(range)
    const tags = new Set(blocks.map(node => node.tagName === 'DIV' ? 'P' : node.tagName))
    const next = {
      block: tags.size > 1 ? 'mixed' : tags.values().next().value || 'P',
      bold: tags.size <= 1 && document.queryCommandState('bold') && !document.queryCommandIndeterm('bold'),
      numbered: blocks.length > 0 && blocks.every(node => /^\d+\.\s/.test(node.textContent)),
      selected: range.toString().replace(/\s/g, '').length,
    }
    setActive(current => Object.keys(next).every(key => next[key] === current[key]) ? current : next)
  }

  useEffect(() => {
    document.addEventListener('selectionchange', updateTools)
    return () => document.removeEventListener('selectionchange', updateTools)
  }, [])

  useLayoutEffect(() => {
    if (previous.current !== body) renderResolutionEditor(editor.current, body)
    previous.current = body
  }, [body])
  useEditorCaret(meetingId + '.resolution.caret', editor)
  useReadingPosition(meetingId + '.resolution', paperRef, focused)
  function sync() {
    const value = readResolutionEditor(editor.current)
    if (previous.current === value) return
    previous.current = value
    onChange(value)
  }
  function selection() {
    const sel = window.getSelection()
    const range = sel?.rangeCount && sel.getRangeAt(0)
    return range && editor.current.contains(range.commonAncestorContainer) ? range : null
  }
  function format(command, value) {
    editor.current.focus()
    document.execCommand(command, false, value)
    sync()
    updateTools()
  }
  function number() {
    editor.current.focus()
    const range = selection()
    if (!range) return
    const picked = selectedBlocks(range)
    if (!picked.length) return format('insertText', '1. ')
    const prev = picked[0].previousElementSibling?.textContent.match(/^(\d+)\.\s/)
    let index = Number(prev?.[1] || 0)
    const remove = picked.every(node => /^\d+\.\s/.test(node.textContent))
    for (const node of picked) {
      const edge = document.createRange()
      edge.selectNodeContents(node)
      edge.collapse(true)
      const first = document.createTreeWalker(node, NodeFilter.SHOW_TEXT).nextNode()
      const prefix = first?.data.match(/^\d+\.\s/)
      if (prefix) edge.setEnd(first,prefix[0].length)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(edge)
      if (remove) format('delete')
      else format('insertText', ++index + '. ')
    }
  }
  function rewrite(selected) {
    const range = selection()
    const part = selected ? range && !range.collapsed && selectedResolution(editor.current, range)
      : {before:'', text:body, after:''}
    if (!part?.text.trim()) return notify?.(selected ? '请先选中需要修改的正文。' : '请先填写会议决议。','error')
    onRewrite({...part, body, label:selected ? '选中内容' : '会议决议全文'})
  }
  function tool(label, content, onClick, pressed) {
    return Btn({
      key: label, type: 'button', className: 'mw-toolbtn', title: label,
      'aria-label': label, 'aria-pressed': pressed,
      onMouseDown: event => event.preventDefault(), onClick,
    }, content)
  }
  function polish(selected) {
    const label = selected ? 'AI 润色选中内容' : 'AI 润色全文'
    const disabled = selected ? !active.selected : !count
    return Btn({
      type: 'button', className: 'mw-toolbtn', disabled, 'aria-label': label,
      title: selected && disabled ? '先选中要润色的文字' : label,
      onMouseDown: event => event.preventDefault(), onClick: () => rewrite(selected),
    }, selected ? (active.selected ? '润色选中 ' + active.selected + ' 字' : '润色选中内容') : '润色全文')
  }
  const levels = ['正文', '一级标题', '二级标题', '三级标题']
  return D({ className: focused ? 'mw-body-edit mw-body-focus' : 'mw-body-edit' },
    focused && D({ className: 'mw-body-heading mw-row' },
      meetingSwitch,
      h('strong', { className: 'mw-ellipsis', title: meetingTitle },
        meetingTitle ? meetingTitle + ' · 会议决议' : '会议决议'),
      Span({ className: 'mw-grow' }),
      Btn({
        type: 'button', className: 'mw-toolbtn', 'aria-pressed': sourceOpen,
        onMouseDown: event => event.preventDefault(), onClick: toggleSource,
      }, h(Icon, {name: 'panel'}), '原始记录')),
    D({ className: 'mw-body-tools', role: 'group', 'aria-label': '会议决议编辑工具' },
      D({ className: 'mw-body-group mw-body-levels', role: 'group', 'aria-label': '段落样式' },
        ...levels.map((label, index) => {
          const tag = index ? 'H' + index : 'P'
          return tool(label, label, () => format('formatBlock', tag.toLowerCase()), (active.block || 'P') === tag)
        })),
      D({ className: 'mw-body-group' },
        tool('加粗', h('b', {style:{fontSize:15}}, 'B'), () => format('bold'), !!active.bold),
        tool('编号', h(Icon, {name:'ordered', size:17}), number, !!active.numbered),
        Span({className:'mw-toolsep'}),
        tool('撤销', h(Icon, {name:'undo'}), () => format('undo')),
        tool('重做', h(Icon, {name:'redo'}), () => format('redo'))),
      D({ className: 'mw-body-group mw-body-actions' },
        Btn({
          type: 'button', className: 'mw-toolbtn', 'aria-expanded': focused,
          'aria-label': focused ? '退出专注编辑' : '专注编辑', title: focused ? '退出专注编辑（Esc）' : '专注编辑',
          onMouseDown: event => event.preventDefault(), onClick: toggleFocus,
        }, h(Icon, {name: focused ? 'shrink' : 'expand' })),
        active.selected > 0 && tool('查历史', h(Fragment, null, h(Icon, { name: 'search', size: 14 }), '查历史'),
          () => { if (selection()) onLookup(window.getSelection().toString()) }),
        active.selected > 0 && polish(true),
        h(ToolMenu, { label:'AI 润色', trigger:h(Fragment,null,h(Icon,{name:'sparkles',size:16}),'AI 润色',h(Icon,{name:'chevronDown',size:12})) },
          polish(true), polish(false)))),
    D({ref:paperRef, className:'mw-body-paper'},
      !count && !body && Span({className:'mw-body-placeholder', style:{zoom:zoom / 100}, 'aria-hidden':true}, '在这里输入或粘贴会议决议…'),
      D({
        ref: editor, className: 'mw-body-prose', style: { zoom: zoom / 100 }, role: 'textbox',
        'aria-label': '会议决议正文', 'aria-multiline': true,
        contentEditable: true, suppressContentEditableWarning: true, onInput: sync,
        onDrop: event => event.preventDefault(),
        onPaste: event => {
          event.preventDefault()
          format('insertText', event.clipboardData.getData('text/plain'))
        },
      })),
    D({ className:'mw-editor-footer' },
      Span({className:'mw-grow'}, '会议决议 · ' + count + ' 字'),
      h(ViewZoom, { label:'会议决议', value:zoom, onChange:setZoom })))
}


/* ---- 59a-generation.js ---- */
function GenerationTime({ start, end }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (end) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [end])
  const seconds = Math.max(0, Math.floor(((end || now) - start) / 1000))
  return Span({ className: 'mw-row mw-small mw-muted', style: { fontVariantNumeric: 'tabular-nums' } },
    h(Icon, { name: 'clock', size: 14 }),
    [Math.floor(seconds / 60), seconds % 60].map(v => String(v).padStart(2, '0')).join(':'))
}

function MinutesGeneration({ generation, proposal, stale, onClose, onApply }) {
  const { start, end, stage, body, count, excluded, index, total } = generation
  const done = !!proposal
  const [expanded, setExpanded] = useState(null)
  const open = expanded ?? (!body && !done)
  const scroll = useRef(null)
  const streamed = useRef(false)
  const [following, setFollowing] = useState(true)
  useLayoutEffect(() => {
    const el = scroll.current
    if (body && !done) streamed.current = true
    if (following && (!done || streamed.current)) el.scrollTop = el.scrollHeight
  }, [body, following, open, done])

  const length = useMemo(() => Array.from(body.replace(/\s/g, '')).length, [body])
  const status = {
    saving: '正在保存会议记录', preparing: '正在准备会议记录', ready: '正在连接 AI 模型',
    writing: body ? '正在撰写会议决议' : '正在整理会议内容',
    retry: '输出受限，正在精简后重新生成',
    part: '正在整理第 ' + index + ' / ' + total + ' 段记录',
    merge: '正在合并 ' + total + ' 段摘要，生成完整纪要',
    checking: '正在核查纪要结构', done: '纪要已生成，请核对草稿',
  }[stage]
  const steps = []
  if (count != null) steps.push('已读取 ' + count.toLocaleString() + ' 字正式记录' +
    (excluded ? '，已排除 ' + excluded + ' 处不相关内容' : ''))
  if (total && stage !== 'part') steps.push('已整理 ' + total + ' 段记录')
  if (body && !done && stage !== 'checking') steps.push('已开始接收纪要正文')
  if (stage === 'checking' || done) steps.push('已收到模型输出')
  if (done) steps.push('已核查纪要结构')
  const warnings = proposal?.warnings || []
  return h(Modal, {
    title: done ? '核对 AI 纪要草稿' : 'AI 正在整理会议纪要',
    width: 940, className: 'mw-generation', onClose,
    footer: h(Fragment, null,
      Span({ className: 'mw-grow mw-small mw-muted' },
        done ? '采用后将自动备份已有原稿。' : '停止生成不会修改原稿和个人事项。'),
      done ? h(Fragment, null,
        h(Button, { onClick: onClose }, '保留原稿'),
        h(Button, { tone: 'primary', disabled: !!stale, onClick: onApply }, '采用草稿'))
        : h(Button, { onClick: onClose }, '停止生成')),
  },
    D({ className: 'mw-gen-progress' },
      D({ className: 'mw-row' },
        Span({ className: done ? 'mw-gen-ok' : 'mw-gen-light' }, h(Icon, { name: done ? 'check' : 'sparkles', size: 18 })),
        Span({ className: 'mw-grow', role: 'status' }, status),
        h(GenerationTime, { start, end }),
        steps.length > 0 && Btn({ type: 'button', className: 'mw-toolbtn', 'aria-expanded': open,
          onClick: () => setExpanded(!open) }, open ? '收起' : '展开', h(Icon, { name: open ? 'chevronUp' : 'chevronDown', size: 13 }))),
      open && steps.map(label => D({ key: label, className: 'mw-row mw-gen-step mw-muted mw-small' },
        Span({ className: 'mw-gen-ok' }, h(Icon, { name: 'check', size: 14 })), label))),
    stale && h(Notice, { tone: 'warn' }, '会议已有新编辑，请保留原稿后重新生成。'),
    D({ className: 'mw-row mw-gen-caption' },
      h('strong', null, '会议决议'),
      Span({ className: 'mw-grow mw-small mw-muted' }, body ? length.toLocaleString() + ' 字' +
        (warnings.length ? ' · ' + warnings.length + ' 项待核实' : '') : '等待正文'),
      !following && !done && h(Button, { size: 'sm', tone: 'ghost', onClick: () => setFollowing(true) },
        h(Icon, { name: 'chevronDown', size: 13 }), '回到最新内容')),
    D({ ref: scroll, tabIndex: 0, className: 'mw-gen-scroll mw-scroll' + (!done && body ? ' mw-gen-live' : ''),
      onScroll: e => {
        const el = e.currentTarget
        setFollowing(el.scrollHeight - el.scrollTop - el.clientHeight < 10)
      } },
      body ? resolutionPreview(body) : D({ className: 'mw-gen-placeholder', 'aria-hidden': true },
        ...[32, 98, 88, 64].map(width => D({ key: width, style: { width: width + '%' } }))),
      warnings.length > 0 && D({ style: { marginTop: 16 } }, h('strong', null, '待核实'),
        h('ul', null, warnings.map((note, i) => h('li', { key: i }, note))))))
}


/* ---- 60-minutes.js ---- */
function formatChineseMeetingTime(meeting) {
  const date = meeting.date || ''
  if (!date) return meeting.startTime || ''
  const [y, m, d] = date.split('-').map(Number)
  const wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][new Date(y, m - 1, d).getDay()]
  const time = meeting.startTime && meeting.endTime ? ` ${meeting.startTime}-${meeting.endTime}` : meeting.startTime ? ` ${meeting.startTime}` : ''
  return `${y}年${m}月${d}日 ${wd}${time}`
}

function minutesPublicationDefaults(workspace, existing = {}) {
  const d = workspace.settings.defaultPublication || {}
  const has = key => existing && Object.prototype.hasOwnProperty.call(existing, key)
  return {
    主送: existing?.主送 || d.to || '与会人员',
    抄送: has('抄送') ? existing.抄送 || '' : (d.cc || ''),
    密级: existing?.密级 || d.classification || '机密',
    发布部门: existing?.发布部门 || d.department || '总裁办',
    发布日期: existing?.发布日期 || localDateStr().replaceAll('-', '.'),
    记录人: existing?.记录人 || d.recorder || '',
    签发人: existing?.签发人 || d.signer || '',
  }
}

function defaultMinutesData(meeting, workspace) {
  return {
    会议名称: meeting.title || '',
    会议时间: formatChineseMeetingTime(meeting),
    会议地点: meeting.location || '',
    会议主题: meeting.theme || '',
    参会人员: meetingParticipantLines(meeting, workspace),
    会议决议正文: '',
    ...minutesPublicationDefaults(workspace),
  }
}

function cloneMinutesData(data) {
  return data ? JSON.parse(JSON.stringify(data)) : data
}

function minutesCompareText(data,actions) {
  if (!data) return ''
  const lines = []
  lines.push('时间：'+data.会议时间,'地点：'+data.会议地点)
  lines.push(`会议名称：${data.会议名称 || ''}`)
  lines.push('会议决议：', ...resolutionBlocks(resolutionBody(data)).map(b => b.plain))
  lines.push('会议主题：'+data.会议主题,'参会人员：'+(data.参会人员||[]).join('、'))
  lines.push('主送：'+data.主送+'　抄送：'+data.抄送, '密级：'+data.密级+'　发布：'+data.发布部门+' '+data.发布日期,
    '记录：'+data.记录人+'　签发：'+data.签发人)
  if (actions) for (const a of actions) lines.push('行动事项 · '+ACTION_FIELD_KEYS.map(k=>a[k]).filter(Boolean).join(' / '))
  return lines.join('\n')
}

function MinutesPreview({ data, meeting }) {
  if (!data) return h('div', { className: 'mw-empty-inline' }, '尚无纪要内容。')
  return D({ className: 'mw-paper' }, [
    h('h2', { key: 'title', style: { textAlign: 'center', margin: '4px 0 18px', fontSize: 21 } }, data.会议名称 || meeting.title || '未命名会议'),
    D({ key: 'facts', className: 'mw-pre', style: { lineHeight: 2, marginBottom: 12 } }, [
      `会议时间：${data.会议时间 || '—'}`,
      `会议地点：${data.会议地点 || '—'}`,
      `会议主题：${data.会议主题 || '—'}`,
      `参会人员：${(data.参会人员 || []).join('\n          ') || '—'}`,
    ]),
    D({key:'content'}, h('strong',null,'会议决议'), resolutionPreview(resolutionBody(data))),
    D({ key: 'action-title', style: { fontWeight: 650, margin: '12px 0 5px' } }, '行动事项'),
    (meeting.actionItems || []).length ? D({ key: 'action-table', style: { overflowX: 'auto' } }, h('table', { className: 'mw-table' }, [
      h('thead', { key: 'h' }, h('tr', null, ['事项描述', '行动计划', '检查标准', '计划时间', '责任人', '责任部门'].map(t => h('th', { key: t }, t)))),
      h('tbody', { key: 'b' }, meeting.actionItems.map((a, i) => h('tr', { key: a.id || i }, [a.desc, a.plan, a.standard, a.deadline, a.owner, a.department].map((v, j) => h('td', { key: j }, v || '—'))))),
    ])) : D({ key: 'no-action', className: 'mw-empty-inline' }, '无行动事项（Word 模板将保留一行占位内容）。'),
    D({ key: 'pub', className: 'mw-pre', style: { marginTop: 14, lineHeight: 1.9, color: 'var(--dsw-alias-label-secondary)' } }, [
      `主送：${data.主送 || '—'}    抄送：${data.抄送 || '—'}    密级：${data.密级 || '—'}`,
      `发布部门：${data.发布部门 || '—'}    发布日期：${data.发布日期 || '—'}`,
      `记录人：${data.记录人 || '—'}    审核/签发人：${data.签发人 || '—'}`,
    ]),
  ])
}

function MinutesVersionModal({ onCheckpoint, onSnapshots, meeting, workspace, updateMeeting, onClose, notify }) {
  const [selectedId, setSelectedId] = useState('')
  const versions = meeting.minutes.versions || []
  const selected = versions.find(v => v.id === selectedId)
  async function restore() {
    if (!selected) return
    if (!window.confirm(`恢复这个纪要历史版本？${selected.actions ? '行动事项也会一起恢复。' : '旧版本未记录行动事项，将保留当前事项。'}\n当前纪要会先保存为一个新的历史版本，不会丢失。`)) return
    if (!await onCheckpoint(meeting, 'restore')) return
    const now = nowIso()
    updateMeeting(m => ({
      ...m, actionItems:selected.actions ? cloneMinutesData(selected.actions) : m.actionItems,
      status: ['completed', 'archived'].includes(m.status) ? m.status : 'draft',
      minutes: {
        ...m.minutes, sourceStamp:'', data: cloneMinutesData(selected.data), updatedAt: now,
        versions: [...m.minutes.versions, {
          id: uid('minutes-version'), at: now, kind: 'restore', label: '恢复版本前自动保存',
          ...archiveFields(m,workspace),
        }],
      },
    }))
    onClose && onClose()
    notify?.('已恢复选中的纪要版本。原纪要版本仍保留在历史中。')
  }
  return h(Modal, {
    title: '正式纪要历史版本', width: 960, onClose,
    footer: [
      h(Button, { key:'auto', onClick:onSnapshots }, '自动快照'),
      h(Button, { key: 'save', disabled:!meeting.minutes.data, onClick: () => {
        const now = nowIso()
        updateMeeting(m => ({ ...m, minutes: { ...m.minutes, versions: [...m.minutes.versions, { id: uid('minutes-version'), at: now, kind: 'manual', label: '手动保存版本', ...archiveFields(m,workspace) }] } }))
        notify?.('已保存当前纪要为历史版本。')
      } }, '保存当前为版本'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      selected ? h(Button, { key: 'restore', tone: 'primary', onClick: restore }, '恢复此版本') : null,
    ],
  }, [
    D({ key: 'body', className: 'mw-grid2', style: { gridTemplateColumns: 'minmax(220px,.66fr) minmax(0,1.34fr)' } }, [
      D({ key: 'list', className: 'mw-panel', style: { maxHeight: 460, overflow: 'auto' } }, versions.length ? [...versions].reverse().map(v => D({ key: v.id, className: 'mw-list-row', style: { cursor: 'pointer', background: selectedId === v.id ? 'var(--dsw-alias-bg-layer-2)' : undefined }, onClick: () => setSelectedId(v.id) }, [
        h(Icon, { key: 'i', name: 'clock', size: 13 }),
        D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-sub', style: { color: 'var(--dsw-alias-label-primary)' } }, fmtDateTime(v.at)), D({ key: 's', className: 'mw-list-sub' }, `${v.kind === 'final' ? '曾定稿' : v.kind === 'ai' ? 'AI 生成' : v.kind === 'restore' ? '恢复前自动保存' : '草稿'}${v.kind !== 'final' && v.label ? ' · ' + v.label : ''}`)]),
      ])) : h('div', { key: 'e', className: 'mw-empty-inline', style: { padding: 16 } }, '尚无纪要版本。')),
      D({ key: 'preview', style: { maxHeight: 460, overflow: 'auto' } }, selected ? D({ className: 'mw-grid2' }, [
        D({ key: 'old', className: 'mw-panel mw-panel-pad' }, [h('div', { key: 't', className: 'mw-xs mw-muted', style: { marginBottom: 5 } }, '选中版本'), h('pre', { key: 'p', className: 'mw-pre' }, minutesCompareText(selected.data,selected.actions))]),
        D({ key: 'new', className: 'mw-panel mw-panel-pad' }, [h('div', { key: 't', className: 'mw-xs mw-muted', style: { marginBottom: 5 } }, '当前版本'), h('pre', { key: 'p', className: 'mw-pre' }, minutesCompareText(meeting.minutes.data,meeting.actionItems))]),
      ]) : h('div', { key: 'e', className: 'mw-empty-inline' }, '选择一个版本，与当前内容对照。')),
    ]),
  ])
}

function ExportDialog({ meeting, workspace, onClose, onFlush, onExported, notify }) {
  const [previewOpen, setPreviewOpen] = useState(false)
  const [precheck, setPrecheck] = useState(null)
  const [error, setError] = useState('')
  const [fileName, setFileName] = useState(`${(meeting.date || '').replaceAll('-', '') || '会议'}_${(meeting.title || '未命名会议')}_会议纪要.docx`)
  const [dir, setDir] = useState(workspace.settings.exportDir || '')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        await onFlush?.()
        const value = await mwApi('export.precheck', { id: meeting.id })
        if (active) setPrecheck(value)
      } catch (e) { if (active) setError(errorMessage(e)) }
    })()
    return () => { active = false }
  }, [meeting.id])
  async function choose() {
    try {
      const picked = await runtimeCtx.uiWorkspace?.pickDirectory?.()
      if (picked) setDir(picked)
    } catch (e) { notify?.('无法打开文件夹选择器：' + errorMessage(e)) }
  }
  async function doExport() {
    setBusy(true); setError('')
    try {
      const expectedRev = await onFlush?.()
      const value = await mwApi('export.word', { id: meeting.id, fileName, dir, expectedRevision:expectedRev })
      setResult(value)
      onExported?.(value)
      notify?.(`Word 已导出：${value.record.fileName}`)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy(false) }
  }
  async function open(action) {
    try { await mwApi('export.open', { id: meeting.id, exportId: result.record.id, action }); notify?.(action === 'reveal' ? '已在文件夹中显示导出文件。' : '已调用系统默认程序打开导出文件。') }
    catch (e) { notify?.('打开失败：' + errorMessage(e)) }
  }
  const errors = precheck?.errors || []
  const canExport = precheck?.ok && !busy
  if (previewOpen) {
    const back = () => setPreviewOpen(false)
    return h(Modal, { key: 'preview', title: '会议纪要预览', width: 900, onClose: back,
      footer: h(Button, { onClick: back }, '返回导出设置') },
      h(MinutesPreview, { data: meeting.minutes.data, meeting }))
  }
  return h(Modal, {
    title: result ? 'Word 导出完成' : '导出 Word 文档', width: 760, onClose,
    footer: result ? [
      h(Button, { key: 'again', onClick: () => setResult(null) }, '再次导出'),
      h(Button, { key: 'open', onClick: () => open('open') }, [h(Icon, { key: 'i', name: 'eye', size: 13 }), '打开文件']),
      h(Button, { key: 'folder', onClick: () => open('reveal') }, [h(Icon, { key: 'i', name: 'folder', size: 13 }), '打开所在目录']),
      h(Button, { key: 'close', tone: 'primary', onClick: onClose }, '关闭'),
    ] : [
      h(Button, { key: 'close', onClick: onClose }, '取消'),
      h(Button, { key: 'preview', onClick: () => setPreviewOpen(true), disabled: busy },
        h(Icon, { name: 'eye' }), '预览'),
      h(Button, { key: 'export', tone: 'primary', onClick: doExport, disabled: !canExport, busy }, [h(Icon, { key: 'i', name: 'download', size: 13 }), '导出 Word']),
    ],
  }, result ? [
    D({ key: 'ok', className: 'mw-notice', style: { marginBottom: 10 } }, [
      h('div', { key: 't', className: 'mw-bold' }, '原生 .docx 已生成'),
      h('div', { key: 'p', className: 'mw-mono', style: { marginTop: 4 } }, result.path),
      result.renamed ? h('div', { key: 'r', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, '同名文件已存在，为免覆盖已自动另存为新文件名。') : null,
    ]),
    D({ key: 'meta', className: 'mw-small' }, `模板：${result.record.templateName || workspace.settings.templateId} · ${(result.record.bytes / 1024).toFixed(1)} KB`),
    D({ key: 'hist', className: 'mw-section' }, [
      D({ key: 'h', className: 'mw-section-title' }, '历史导出版本'),
      (meeting.exports || []).length ? D({ key: 'l', className: 'mw-panel mw-list', style: { maxHeight: 180, overflow: 'auto' } }, meeting.exports.slice(0, 10).map(x => D({ key: x.id, className: 'mw-list-row' }, [
        D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-title', style: { fontSize: 12 } }, x.fileName), D({ key: 's', className: 'mw-list-sub' }, `${fmtDateTime(x.at)} · ${x.templateName || ''}`)]),
        h(Button, { key: 'o', size: 'sm', onClick: async () => { try { await mwApi('export.open', { id: meeting.id, exportId: x.id, action: 'open' }) } catch (e) { notify?.(errorMessage(e)) } } }, '打开'),
        h(Button, { key: 'r', size: 'sm', onClick: async () => { try { await mwApi('export.open', { id: meeting.id, exportId: x.id, action: 'reveal' }) } catch (e) { notify?.(errorMessage(e)) } } }, '目录'),
      ]))) : null,
    ]),
  ] : [
    error ? h(Notice, { key: 'err', tone: 'error', style: { marginBottom: 10 } }, error) : null,
    !precheck && !error ? D({ key: 'loading', className: 'mw-row' }, [h(Spinner, { key: 's' }), '正在检查导出条件…']) : null,
    errors.length ? D({ key: 'check', className: 'mw-notice error', style: { marginBottom: 8 } }, [
      h('div', { key: 't', className: 'mw-bold' }, '必须先处理以下错误'),
      ...errors.map((x, i) => h('div', { key: i }, '• ' + x.message)),
    ]) : null,
    D({ key: 'dest', className: 'mw-grid2', style: { marginTop: 12 } }, [
      h(Field, { key: 'name', label: '文件名称', hint: '无需填写 .docx 时会自动补上；默认文件名：日期_会议名称_会议纪要.docx' }, h('input', { className: 'mw-input', value: fileName, onChange: e => setFileName(e.target.value) })),
      h(Field, { key: 'dir', label: '保存文件夹', hint: '同名文件不会覆盖；会自动另存为带序号的副本。' }, D({ className: 'mw-row' }, [h('input', { key: 'i', className: 'mw-input', value: dir, onChange: e => setDir(e.target.value) }), h(Button, { key: 'b', onClick: choose }, '选择…')])),
    ]),
    D({ key: 'note', className: 'mw-xs mw-muted', style: { marginTop: 10, lineHeight: 1.7 } }, '会严格使用当前模板；导出使用当前纪要内容及行动事项。导出不会覆盖已有文件。'),
  ])
}

function MinutesRewriteDialog({ rewrite, onClose, onApply, onFlush, notify }) {
  const [mode, setMode] = useState(rewrite.mode || 'polish')
  const [instruction, setInstruction] = useState(rewrite.instruction || '')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  async function run() {
    setLoading(true); setError('')
    try {
      await onFlush?.()
      const value = await mwApi('ai.rewrite', { id:rewrite.meetingId, text: rewrite.text, mode, instruction })
      setResult(value.text)
    } catch (e) { setError(errorMessage(e)) } finally { setLoading(false) }
  }
  return h(Modal, {
    title: `AI 修改 · ${rewrite.label || '选中段落'}`, width: 860, onClose,
    footer: [
      h(Button, { key: 'cancel', onClick: onClose }, '取消'),
      result ? h(Button, { key: 'apply', tone: 'primary', onClick: async () => { if (await onApply(result)) onClose() } }, '应用修改') : h(Button, { key: 'run', tone: 'primary', onClick: run, busy: loading }, [h(Icon, { key: 'i', name: 'sparkles', size: 13 }), '生成修改建议']),
    ],
  }, [
    error ? h(Notice, { key: 'e', tone: 'error', style: { marginBottom: 8 } }, error) : null,
    D({ key: 'modes', className: 'mw-row mw-row-wrap', style: { marginBottom: 8 } }, [
      ...[['polish', '润色'], ['concise', '精简'], ['formal', '正式公文表述']].map(([m, label]) => h(Button, { key: m, size: 'sm', tone: mode === m ? 'primary' : '', disabled: loading, onClick: () => { setMode(m); setResult('') } }, label)),
      h(Button, { key: 'custom', size: 'sm', tone: mode === 'custom' ? 'primary' : '', disabled: loading, onClick: () => { setMode('custom'); setResult('') } }, '自定义要求'),
    ]),
    mode === 'custom' ? h('input', { key: 'ins', className: 'mw-input', value: instruction, placeholder: '例如：合并重复意思，语气更克制，不改变事实与决策力度', onChange: e => { setInstruction(e.target.value); setResult('') }, disabled: loading, style: { marginBottom: 8 } }) : null,
    D({ key: 'cols', className: 'mw-grid2' }, [
      h(Field, { key: 'old', label: '修改前' }, h('div', { className: 'mw-panel mw-panel-pad' }, resolutionPreview(rewrite.text))),
      h(Field, { key: 'new', label: '修改后（可继续回到表单手动修改）' }, h('div', { className: 'mw-panel mw-panel-pad' }, result ? resolutionPreview(result) : h('div', { className: 'mw-empty-inline' }, loading ? '正在生成建议…' : '选择方式后点击“生成修改建议”。'))),
    ]),
    D({ key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 8 } }, 'AI 按当前正文或选区润色，不参考原始记录中的标注。点击「应用修改」后才会替换草稿。'),
  ])
}

function MinutesTab({ meetingSwitch, onCheckpoint, meeting, workspace, updateMeeting, onFlush, onSaveNow, onApplySaved, notify, onSwitchTab, onOpenExport, onReviewAnnotations }) {
  const shell = useRef(null)
  const draft = useRef(null)
  const width = usePanelWidth(shell)
  const narrow = width < 900
  const [sourceChoice, setSourceChoice] = useViewSetting('sourceOpen', null)
  const [focusChoice, setFocused] = useViewSetting('minutes.focus', false)
  const focused = focusChoice && !!meeting.minutes.data
  const [focusSource, setFocusSource] = useViewSetting('focusSource', false)
  const [sourceWidth, setSourceWidth] = useViewSetting('sourceWidth', null)
  useReadingPosition(meeting.id + '.draft', draft, !focused)
  useFieldPosition(meeting.id + '.minutes.field', draft)
  const lookup = useHistoryLookup()
  const sourceOpen = !lookup.open && (focused ? focusSource : sourceChoice ?? !narrow)
  const setSourceOpen = focused ? setFocusSource : setSourceChoice
  const drawer = focused ? width < 600 : narrow
  const split = sourceOpen && !drawer
  const maxWidth = Math.max(220, width - 360)
  const paneWidth = Math.min(sourceWidth ?? Math.round(width * .32), maxWidth)
  function resizeSource(value) {
    setSourceWidth(Math.max(220, Math.min(value, maxWidth)))
  }
  useEffect(() => {
    if (!focused) return
    function exitOnEscape(event) {
      if (shell.current?.closest('[inert]')) return
      if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented) return
      if (event.target.closest?.('[role="dialog"]')) return
      if (drawer && sourceOpen) setFocusSource(false)
      else setFocused(false)
    }
    document.addEventListener('keydown', exitOnEscape)
    return () => document.removeEventListener('keydown', exitOnEscape)
  }, [focused, drawer, sourceOpen])

  const [section, setSection] = useState('base')
  const focusNext = useRef(null)
  useLayoutEffect(() => {
    if (!focusNext.current) return
    draft.current.querySelector(focusNext.current)?.focus()
    focusNext.current = null
  }, [meeting.minutes.data])
  function jumpTo(id) {
    const el = draft.current.querySelector('[data-section="' + id + '"]')
    if (!el) return
    el.focus({ preventScroll: true })
    draft.current.scrollTop = el.offsetTop
    setSection(id)
  }
  function trackSection(event) {
    const el = event.currentTarget
    const sections = [...el.querySelectorAll('[data-section]')]
    const current = el.scrollTop > 0 && el.scrollHeight - el.scrollTop <= el.clientHeight + 2 ?
      sections.at(-1) : sections.filter(node => node.offsetTop <= el.scrollTop + 32).at(-1)
    setSection(current?.dataset.section || 'base')
  }
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [proposal,setProposal] = useState(null)
  const [generation, setGeneration] = useState(null)
  const activeRequest = useRef(null)
  useEffect(() => {
    setGeneration(null)
    setProposal(null)
    setBusy('')
    return () => {
      activeRequest.current?.abort()
      activeRequest.current = null
    }
  }, [meeting.id])

  function closeGeneration() {
    activeRequest.current?.abort()
    activeRequest.current = null
    setBusy('')
    setGeneration(null)
    setProposal(null)
  }
  const [historyOpen, setHistoryOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [rewrite, setRewrite] = useState(null)
  const data = meeting.minutes.data

  function editData(recipe) {
    updateMeeting(m => {
      if (!m.minutes.data) return m
      const next = cloneMinutesData(m.minutes.data)
      const result = recipe(next) || next
      return {
        ...m,
        minutes: { ...m.minutes, data: result, updatedAt: nowIso() },
      }
    })
  }
  function setField(key, value) { editData(d => { d[key] = value; return d }) }
  function initManual() {
    focusNext.current = '[data-section=base] input'
    updateMeeting(m => ({
      ...m, status: ['completed', 'archived'].includes(m.status) ? m.status : 'draft',
      minutes: { ...m.minutes, data: defaultMinutesData(m, workspace), sourceStamp:sourceStamp(m), updatedAt: nowIso(), warnings: [] },
    }))
  }
  function syncBasics() {
    if (!data) return
    if (!window.confirm('同步会替换草稿里的会议名称、时间、地点、主题和参会人员，保留决议和行动事项。继续吗？')) return
    editData(d => {
      d.会议名称 = meeting.title || d.会议名称
      d.会议时间 = formatChineseMeetingTime(meeting) || d.会议时间
      d.会议地点 = meeting.location || d.会议地点
      d.会议主题 = meeting.theme ?? ''
      d.参会人员 = meetingParticipantLines(meeting, workspace)
      return d
    })
    notify?.('已将会议名称、时间、地点、主题和实际参会人员同步到当前纪要草稿。')
  }
  const [annotationError, setAnnotationError] = useState(false)
  async function generate() {
    if (busy) return
    if (data && !window.confirm('将基于已保存的会议记录生成建议，核对后可选择采用。\n\n采用建议时会把原稿保存为历史版本；原始会议记录、行动事项和个人跟进事项不会被修改。确认继续？')) return
    const controller = new AbortController()
    const { signal } = controller
    activeRequest.current = controller
    let state = { start: Date.now(), stage: 'saving', body: '' }
    setGeneration(state)
    setBusy('ai'); setError(''); setAnnotationError(false)
    let timer
    function progress(event) {
      if (signal.aborted) return
      if (event.text) {
        state = { ...state, body: state.body + event.text }
        if (!timer) timer = setTimeout(() => {
          timer = null
          if (!signal.aborted) setGeneration(state)
        }, 60)
      } else {
        state = { ...state, ...event, body: event.stage === 'checking' ? state.body : '' }
        setGeneration(state)
      }
    }
    try {
      const expected = await onFlush?.()
      if (signal.aborted) return
      progress({ stage: 'preparing' })
      const value = await mwApi('ai.minutes', { id: meeting.id, expectedRevision: expected }, signal, progress)
      if (signal.aborted) return
      setGeneration({ ...state, end: Date.now(), stage: 'done', body: value.data.会议决议正文 })
      setProposal({...value,stamp:sourceStamp(meeting),before:JSON.stringify(data)})
    } catch (e) {
      if (signal.aborted) return
      setGeneration(null)
      setError(errorMessage(e))
      setAnnotationError(e.code === 'irrelevant_anchor')
    } finally {
      clearTimeout(timer)
      if (activeRequest.current === controller) {
        activeRequest.current = null
        setBusy('')
      }
    }
  }
  const stale = proposal && (proposal.meetingId !== meeting.id || proposal.revision !== meeting.revision ||
    proposal.stamp !== sourceStamp(meeting) || proposal.before !== JSON.stringify(data))
  async function applyProposal() {
    if (!proposal || stale) return
    if (!await onCheckpoint(meeting, 'ai')) return
    const at = nowIso()
    updateMeeting(m => {
      if (m.id !== proposal.meetingId || m.revision !== proposal.revision || proposal.stamp!==sourceStamp(m) || proposal.before!==JSON.stringify(m.minutes.data)) return m
      const versions = [...m.minutes.versions]
      if (m.minutes.data) versions.push({id:uid('minutes-version'),at,kind:'manual',label:'采用 AI 建议前',...archiveFields(m,workspace)})
      return {...m,status:['completed', 'archived'].includes(m.status) ? m.status : 'draft',minutes:{...m.minutes,versions,
        data:{...proposal.data, ...m.minutes.data, 会议主题:m.theme ?? '', 会议决议正文:proposal.data.会议决议正文},
        updatedAt:at,sourceStamp:sourceStamp(m),
        generatedAt:at,generatedBy:proposal.model,warnings:proposal.warnings || []}}
    })
    closeGeneration()
  }
  function saveVersion() {
    const now = nowIso()
    updateMeeting(m => ({ ...m, minutes: { ...m.minutes, versions: [...m.minutes.versions, { id: uid('minutes-version'), at: now, kind: 'manual', label: '手动保存版本', ...archiveFields(m,workspace) }] } }))
    notify?.('已保存纪要版本。')
  }
  async function applyRewrite(text) {
    if (rewrite.meetingId !== meeting.id || rewrite.body !== data?.会议决议正文)
      return notify?.('正文已变化，请重新选择并润色。','error')
    if (!await onCheckpoint(meeting, 'rewrite')) return false
    setField('会议决议正文', rewrite.before + text + rewrite.after)
    notify?.('已应用 AI 修改建议到当前纪要草稿。')
    return true
  }
  return D({ ref: shell, className: 'mw-minutes', onKeyDown: e => {
    if (!focused && e.key === 'Escape' && drawer && sourceOpen) setSourceChoice(false)
  } }, [
    D({ key: 'head', className: 'mw-minutes-bar' },
      Btn({ type: 'button', className: 'mw-toolbtn', 'aria-pressed': sourceOpen,
        onClick: () => { lookup.close(); setSourceChoice(!sourceOpen) } }, h(Icon, { name: 'panel' }), '原始记录'),
      data && D({ className: 'mw-sections', role: 'navigation', 'aria-label': '纪要章节' },
        ...[['base', '基本信息'], ['res', '会议决议'], ['pub', '发布信息'], ['act', '行动事项']].map(([id, label]) =>
          Btn({ key: id, type: 'button', className: 'mw-toolbtn', 'aria-current': section === id ? 'location' : undefined,
            onClick: () => jumpTo(id) }, label))),
      D({ className: 'mw-minutes-actions' }, data ? h(Fragment, null,
        h(Button, { size:'sm', tone:'ghost', title:'AI 重新生成', onClick: generate, busy: busy === 'ai' }, h(RegenerateMinutesIcon), Span({className:'mw-action-label'}, 'AI 重新生成')),
        h(IconButton, { icon: 'clock', title: '历史版本与对比', onClick: () => setHistoryOpen(true) }),
        Span({ className: 'mw-toolsep' }),
        h(ToolMenu, { label: '更多纪要操作', trigger: h('strong', {style:{fontSize:16}}, '···') },
          h(Button, { size:'sm', tone:'ghost', onClick: saveVersion }, h(Icon, {name:'save'}), '保存版本'),
          h(CollectMinutes, { meeting, onFlush, notify })),
        h(Button, { size: 'sm', tone: 'primary', onClick: () => setExportOpen(true), disabled: !!busy },
          h(Icon, { name: 'download' }), '导出 Word'))
        : h(Button, { size:'sm', onClick:()=>setHistoryOpen(true) }, '历史版本'))),
    error ? h(Notice, { key: 'error', tone: 'error', style: { marginBottom: 8 } }, [h('div', { key: 'm' }, error), h(Button, { key: 'r', size: 'sm', onClick: annotationError ? onReviewAnnotations : generate, style: { marginTop: 5 }, disabled: busy === 'ai' }, annotationError ? '核对标注' : '重试 AI 生成')]) : null,
    generation ? h(MinutesGeneration, { key: 'proposal', generation, proposal, stale,
      onClose: closeGeneration, onApply: applyProposal }) : null,
    D({ key: 'grid', className: 'mw-minutes-layout' }, [
      sourceOpen && drawer && Btn({ key: 'mask', className: 'mw-drawer-mask', 'aria-label': '关闭原始记录', onClick: () => setSourceOpen(false) }),
      h(SourcePanel, { key: 'left', meeting, open: sourceOpen, paneWidth: split ? paneWidth : undefined,
        close: () => setSourceOpen(false), edit: () => onSwitchTab('record') }),
      split && D({
        key: 'divider', className: 'mw-resizer mw-source-divider', role: 'separator', tabIndex: 0,
        'aria-label': '调整原始记录宽度', 'aria-orientation': 'vertical',
        'aria-valuemin': 220, 'aria-valuemax': maxWidth, 'aria-valuenow': paneWidth,
        onPointerDown: e => {
          if (e.button !== 0) return
          e.preventDefault()
          e.currentTarget.setPointerCapture(e.pointerId)
        },
        onPointerMove: e => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
          resizeSource(e.clientX - shell.current.getBoundingClientRect().left - 4)
        },
        onKeyDown: e => {
          if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
          e.preventDefault()
          resizeSource(paneWidth + (e.key === 'ArrowLeft' ? -20 : 20))
        },
      }),
      D({ key: 'right', className: 'mw-draft' },
        D({ ref: draft, className: 'mw-draft-scroll mw-scroll', onScroll: trackSection }, data ? [
        D({ key: 'base', 'data-section': 'base', tabIndex: -1 }, [
          D({ key: 'top', className: 'mw-row mw-row-wrap mw-doc-heading' },
            h('strong', null, '基本信息'),
            Span({ className: 'mw-grow mw-small mw-muted mw-ellipsis', title: meeting.minutes.generatedBy?.model },
              [fmtDateTime(meeting.minutes.updatedAt), meeting.minutes.generatedBy?.model].filter(Boolean).join(' · ')),
          h(Button, { key: 'sync', size: 'sm', onClick: syncBasics, title: '把会议信息中的名称、时间、地点、主题和实际参会人员同步过来' }, '同步会议信息')),
          D({ key: 'g2', className: 'mw-grid2' }, [
            h(Field, { key: 'name', label: '会议名称（完整标题）' }, h('input', { className: 'mw-input', value: data.会议名称 || '', 'data-position': '会议名称', onChange: e => setField('会议名称', e.target.value), placeholder: '使用最终确认的完整标题，不要重复加“会议纪要”' })),
            h(Field, { key: 'time', label: '会议时间' }, h('input', { className: 'mw-input', value: data.会议时间 || '', 'data-position': '会议时间', onChange: e => setField('会议时间', e.target.value) })),
          ]),
          D({ key: 'g2b', className: 'mw-grid2', style: { marginTop: 8 } }, [
            h(Field, { key: 'loc', label: '会议地点' }, h('input', { className: 'mw-input', value: data.会议地点 || '', 'data-position': '会议地点', onChange: e => setField('会议地点', e.target.value) })),
            h(Field, { key: 'theme', label: '会议主题' }, h('input', { className: 'mw-input', value: data.会议主题 || '', 'data-position': '会议主题', onChange: e => setField('会议主题', e.target.value) })),
          ]),
          h(Field, { key: 'people', label: '参会人员', hint: '每行一个分组，按填写顺序输出。', style: { marginTop: 12 } }, h('textarea', { className: 'mw-textarea', rows: 4, value: (data.参会人员 || []).join('\n'), 'data-position': '参会人员', onChange: e => setField('参会人员', e.target.value.split(/\n/)) })),
        ]),
        D({ key: 'res', 'data-section': 'res', tabIndex: -1 }, [
          h(ResolutionEditor, {key:meeting.id, onLookup:lookup.show, meetingSwitch, meetingTitle: meeting.title, meetingId:meeting.id, body:resolutionBody(data), notify,
            focused, setFocused, sourceOpen, toggleSource: () => { lookup.close(); setFocusSource(!sourceOpen) },
            onChange:value=>setField('会议决议正文',value),
            onRewrite:part=>setRewrite({...part,meetingId:meeting.id})}),
        ]),
        D({ key: 'pub', 'data-section': 'pub', tabIndex: -1 }, [
          D({ key: 'h', className: 'mw-section-title' }, '发布信息'),
          D({ key: 'g1', className: 'mw-grid3' }, [
            h(Field, { key: 'to', label: '主送' }, h('input', { className: 'mw-input', value: data.主送 || '', 'data-position': '主送', onChange: e => setField('主送', e.target.value) })),
            h(Field, { key: 'cc', label: '抄送' }, h('input', { className: 'mw-input', value: data.抄送 || '', 'data-position': '抄送', onChange: e => setField('抄送', e.target.value) })),
            h(Field, { key: 'level', label: '密级' }, h('input', { className: 'mw-input', value: data.密级 || '', 'data-position': '密级', onChange: e => setField('密级', e.target.value) })),
            h(Field, { key: 'dept', label: '发布部门' }, h('input', { className: 'mw-input', value: data.发布部门 || '', 'data-position': '发布部门', onChange: e => setField('发布部门', e.target.value) })),
            h(Field, { key: 'date', label: '发布日期' }, h('input', { className: 'mw-input', value: data.发布日期 || '', 'data-position': '发布日期', onChange: e => setField('发布日期', e.target.value) })),
            h(Field, { key: 'rec', label: '记录人' }, h('input', { className: 'mw-input', value: data.记录人 || '', 'data-position': '记录人', onChange: e => setField('记录人', e.target.value) })),
            h(Field, { key: 'sign', label: '审核 / 签发人' }, h('input', { className: 'mw-input', value: data.签发人 || '', 'data-position': '签发人', onChange: e => setField('签发人', e.target.value) })),
          ]),
          h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 8, lineHeight: 1.6 } }, '默认值来自设置；修改这里只影响当前纪要，不会改动设置，也不会修改已经生成的历史纪要。'),
        ]),
        D({ key: 'act', 'data-section': 'act', tabIndex: -1 }, [
          D({ key: 'h', className: 'mw-section-title' }, ['行动事项表', h('span', { key: 'c', className: 'mw-xs mw-muted' }, `${meeting.actionItems.length} 条 · 将自动写入 Word 表格`)]),
          h(ActionItemsEditor, { key: 'ed', meeting, updateMeeting, workspace, onLocate: undefined, notify, onFlush }),
        ]),
      ] : h(EmptyState, { key: 'empty', title: '创建会议纪要', children: '可从原始记录生成草稿，核对后再采用。也可以手动编写。', action: h('div', { key: 'btns', className: 'mw-row mw-row-wrap', style: { justifyContent: 'center' } }, [
        h(Button, { key: 'gen', tone: 'primary', onClick: generate, busy: busy === 'ai' }, [h(Icon, { key: 'i', name: 'sparkles', size: 13 }), 'AI 生成草稿']),
        h(Button, { key: 'manual', onClick: initManual }, '手动编写'),
      ]) })),
    ),
      lookup.panel({ meetingId: meeting.id, title: data?.会议名称 || meeting.title, date: meeting.date }, notify),
      ]),
    historyOpen === 'auto' ? h(SnapshotHistory, {
      meeting, section:'minutes', updateMeeting, onCheckpoint, notify,
      onBack:()=>setHistoryOpen(true), onClose:()=>setHistoryOpen(false),
    }) : historyOpen ? h(MinutesVersionModal, { onCheckpoint, onSnapshots:()=>setHistoryOpen('auto'), key: 'hist', meeting, workspace, updateMeeting, onClose: () => setHistoryOpen(false), notify }) : null,
    exportOpen ? h(ExportDialog, { key: 'exp', meeting, workspace, onClose: () => setExportOpen(false), onFlush, notify, onExported: value => onOpenExport?.(value) }) : null,
    rewrite ? h(MinutesRewriteDialog, { key: 'rw', rewrite, onClose: () => setRewrite(null), onApply: applyRewrite, onFlush, notify }) : null,
  ])
}


/* ---- 64-followup-queue.js ---- */
// Keep unacknowledged fields together, even when a second edit overlaps a write.
function followupQueue(send, show, warn) {
  const pending = new Map()
  const timers = new Map()
  const writes = new Map()
  let scope = ''
  const keyFor = (id, meetingId) => 'mw.followup.' + JSON.stringify([scope, meetingId, id])

  function forget(entry) {
    try {
      if (localStorage.getItem(entry.key) === entry.raw) localStorage.removeItem(entry.key)
    } catch { warn('无法清理跟进草稿，请检查浏览器存储。') }
  }

  function save(id) {
    clearTimeout(timers.get(id))
    timers.delete(id)
    if (writes.has(id)) return writes.get(id)
    if (!pending.has(id)) return Promise.resolve()
    const write = (async () => {
      while (pending.has(id)) {
        const entry = pending.get(id)
        const result = await send({ id, meetingId: entry.meetingId, patch: entry.patch })
        forget(entry)
        if (pending.get(id) === entry) pending.delete(id)
        show(id, pending.get(id)?.patch || entry.patch, result)
      }
    })().catch(error => {
      warn('跟进事项尚未保存，修改后或离开页面时将重试。' + errorMessage(error))
      throw error
    }).finally(() => writes.delete(id))
    writes.set(id, write)
    return write
  }

  function edit(id, meetingId, changes, immediate = false) {
    const patch = { ...pending.get(id)?.patch, ...changes }
    const key = keyFor(id, meetingId)
    const raw = JSON.stringify({ token: uid('edit'), patch })
    pending.set(id, { meetingId, patch, key, raw })
    show(id, patch)
    try { localStorage.setItem(key, raw) }
    catch {
      immediate = true
      warn('本机跟进草稿写入失败，正在尝试立即保存，请勿关闭页面。')
    }
    clearTimeout(timers.get(id))
    const run = () => { void save(id).catch(() => {}) }
    if (immediate || 'completed' in changes) run()
    else timers.set(id, setTimeout(run, 500))
  }

  async function recover(dataDir, items) {
    scope = dataDir
    const drafts = []
    for (const item of items) {
      const key = keyFor(item.id, item.meetingId)
      try {
        const raw = localStorage.getItem(key)
        if (!raw) continue
        const { patch } = JSON.parse(raw)
        const changes = {}
        if (typeof patch.title === 'string' && patch.title !== item.title) changes.title = patch.title
        if (typeof patch.completed === 'boolean' && patch.completed !== item.completed) changes.completed = patch.completed
        if (Object.keys(changes).length) drafts.push({ ...item, key, raw, patch: changes })
        else forget({ key, raw })
      } catch { warn('本机跟进草稿读取失败。') }
    }
    if (!drafts.length) return
    const restore = window.confirm('发现 ' + drafts.length + ' 条未同步的跟进修改。确定将恢复并保存这些修改，取消将保留草稿，稍后再处理。')
    if (!restore) return
    for (const draft of drafts) {
      pending.set(draft.id, draft)
      show(draft.id, draft.patch)
    }
    await flush()
  }

  function flush() {
    return Promise.all([...pending.keys()].map(save))
  }
  return { edit, recover, flush, dirty: () => pending.size > 0 }
}


/* ---- 65-followups.js ---- */
// Old recovery drafts may still contain the former follow-up form.
function simpleFollowUp(item, meetingId) {
  return {
    id: item.id, title: item.title || '', completed: !!item.completed, meetingId,
    ...(item.sourceAnnotationId ? { sourceAnnotationId: item.sourceAnnotationId } : {}),
  }
}

function FollowUpRow({ item, source, onOpen, onChange, onDelete, autoFocus }) {
  const title = item.title || ''
  return D({ className: 'mw-follow-row', 'data-done': !!item.completed },
    Inp({ type: 'checkbox', checked: !!item.completed,
      'aria-label': (item.completed ? '取消完成 ' : '完成 ') + (title || '未命名事项'),
      onChange: e => onChange({ completed: e.target.checked }) }),
    TA({ className: 'mw-follow-text', 'data-position': 'follow.' + item.id, 'aria-label': '事项内容', value: title, rows: 1,
      autoFocus, placeholder: '填写事项内容', onChange: e => onChange({ title: e.target.value }) }),
    onOpen ? Btn({ type: 'button', className: 'mw-follow-link', onClick: onOpen, title: [item.meetingDate, source].filter(Boolean).join(' · ') },
      h(Icon, { name: 'calendar', size: 14 }),
      Span({ className: 'mw-follow-source' },
        Span({ className: 'mw-ellipsis' }, source),
        item.meetingDate && h('time', { dateTime: item.meetingDate }, item.meetingDate)),
      h(Icon, { name: 'chevronRight', size: 13 })) : null,
    onDelete && h(IconButton, { icon: 'trash', title: '删除跟进事项', onClick: onDelete }))
}

function MeetingFollowUpsTab({ meeting, updateMeeting, onGoFollowups, compact = false }) {
  const added = useRef(null)
  function add() {
    const item = simpleFollowUp({ id: uid('followup') }, meeting.id)
    added.current = item.id
    updateMeeting(m => ({ ...m, followUps: [...m.followUps, item] }))
  }
  function remove(id) {
    if (window.confirm('删除这条跟进事项？')) {
      updateMeeting(m => ({ ...m, followUps: m.followUps.filter(f => f.id !== id) }))
    }
  }
  return D({ className: 'mw-follow-local' },
    D({ className: 'mw-row mw-row-wrap' },
      !compact && h('h1', { className: 'mw-page-title' }, '需跟进事项'),
      Span({ className: 'mw-grow' }),
      onGoFollowups && h(Button, { tone: 'ghost', size: 'sm', onClick: onGoFollowups }, '我的跟进', h(Icon, { name: 'chevronRight' })),
      h(Button, { size: 'sm', tone: compact ? 'ghost' : 'primary', onClick: add }, h(Icon, { name: 'plus' }), '新增事项')),
    meeting.followUps.length ? meeting.followUps.map(item => h(FollowUpRow, {
      key: item.id, item, autoFocus: added.current === item.id,
      onChange: patch => updateMeeting(m => ({
        ...m, followUps: m.followUps.map(f => f.id === item.id ? { ...f, ...patch } : f),
      })),
      onDelete: () => remove(item.id),
    })) : h(EmptyState, { title: '暂无跟进事项' }, '选中记录中的文字并标记为「跟进」，或直接新增。'))
}

function FollowupsView({ followUps, onOpenMeeting, onPatch }) {
  const pending = followUps.filter(item => !item.completed)
  return D({ className: 'mw-page mw-scroll mw-follow-page' },
    D({ className: 'mw-follow-sheet' },
      h('h1', { className: 'mw-page-title' }, '我的跟进'),
      pending.length ? h(Fragment, null,
        D({ className: 'mw-follow-columns' }, Span(null, '完成'), Span(null, '事项内容'), Span(null, '来源会议')),
        pending.map(item => h(FollowUpRow, {
          key: item.id, item, source: item.meetingTitle || '未命名会议',
          onOpen: () => onOpenMeeting(item.meetingId, 'followups'),
          onChange: patch => onPatch(item.id, item.meetingId, patch),
        }))) : followUps.length ? h(EmptyState, { title: '跟进事项已全部完成' }, '可在来源会议中查看已完成事项或取消勾选。')
        : h(EmptyState, { title: '暂无跟进事项' }, '在会议记录中选中文字并标记为「跟进」即可添加。')))
}


/* ---- 66-knowledge-dialogs.js ---- */
function KnowledgeEdit({ record, revision, onClose, onDone }) {
  const [form, setForm] = useState(record || { title: '', date: localDateStr(), body: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const title = useRef(null)
  const fields = useRef(null)
  useFieldPosition('knowledge.edit.' + record?.id, fields, !!record)
  const changed = ['title','date','body'].some(k => form[k] !== (record?.[k] ?? (k === 'date' ? localDateStr() : '')))
  function close() {
    if (!changed || window.confirm('放弃未保存的纪要修改？')) onClose()
  }
  async function save() {
    setBusy(true)
    try { onDone(await mwApi('knowledge.save', { record: form, id: record?.id, revision })) }
    catch (e) { setError(errorMessage(e)); setBusy(false) }
  }
  function field(key, label, props) {
    return h(Field, { label }, h(key === 'body' ? 'textarea' : 'input', {
      'data-position': key === 'date' ? undefined : key, className: key === 'body' ? 'mw-textarea' : 'mw-input', ...props,
      value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }),
    }))
  }
  return h(Modal, { title: record ? '编辑历史纪要' : '新增历史纪要', width: 780, initialFocus: title,
    onClose: busy ? null : close, footer: h(Fragment, null,
      h(Button, { disabled: busy, onClick: close }, '取消'),
      h(Button, { busy, tone: 'primary', onClick: save, disabled: !form.title.trim() || !form.date || !form.body.trim() }, '保存纪要')) },
    D({ ref: fields, className: 'mw-kb-form' },
      field('title', '会议名称', { ref: title }), field('date', '会议日期', { type: 'date' }),
      field('body', '纪要正文', { rows: 14 }), error && h(Notice, { tone: 'error' }, error)))
}

const KB_KINDS = { new: '可新增', duplicate: '完全重复', conflict: '同名同日', similar: '正文相同', invalid: '异常' }

function KnowledgeImport({ records, onClose, onDone }) {
  const [batch, setBatch] = useState(null)
  const [choices, setChoices] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')
  async function preview(files) {
    if (!files.length) return
    setBusy(true); setError(''); setBatch(null); setChoices([]); setFilter('')
    try {
      const rows = [], labels = [], issues = []
      for (const file of files) {
        let data
        try { data = JSON.parse((await file.text()).replace(/^\uFEFF/, '')) }
        catch { issues.push(file.name + ' 无法读取，请检查 JSON 格式。'); continue }
        if (!Array.isArray(data) || !data.length) { issues.push(file.name + ' 需要包含非空的纪要数组。'); continue }
        data.forEach((entry, i) => {
          const row = {}
          for (const k of ['title','date','body']) if (typeof entry?.[k] === 'string') row[k] = entry[k]
          rows.push(row)
          labels.push(file.name + ' · 第 ' + (i + 1) + ' 条')
        })
      }
      setError(issues.join(' '))
      if (!rows.length) return
      const result = await mwApi('knowledge.preview', { rows })
      setBatch({ ...result, rows, labels })
      setChoices(result.plan.map(item => item.kind === 'new' ? 'add' : 'skip'))
    } catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }
  async function commit() {
    setBusy(true)
    try {
      onDone(await mwApi('knowledge.import', { rows: batch.rows, actions: choices, revision: batch.revision }))
    } catch (e) { setError(errorMessage(e)); setBusy(false) }
  }
  const count = choices.filter(v => v !== 'skip').length
  const updates = choices.filter(v => v === 'update').length
  return h(Modal, { title: '导入历史会议纪要', width: 900, onClose: busy ? null : onClose,
    footer: h(Fragment, null,
      Span({ className: 'mw-grow mw-muted' }, batch && ('新增 ' + (count - updates) + ' · 更新 ' + updates + ' · 跳过 ' + (choices.length - count))),
      h(Button, { onClick: onClose, disabled: busy }, '取消'),
      h(Button, { onClick: commit, tone: 'primary', busy, disabled: !count }, '导入 ' + count + ' 份')) },
    D({ className: 'mw-kb-form' },
      h(Field, { label: '选择一个或多个 JSON 文件', hint: '每个文件为数组，每条纪要需包含 title（会议名称）、date（日期）和 body（正文）。' },
        Inp({ type: 'file', multiple: true, accept: '.json,application/json', disabled: busy,
          onChange: e => { preview(Array.from(e.target.files)); e.target.value = '' } })),
      error && h(Notice, { tone: 'error' }, error),
      batch && D(null,
        D({ className: 'mw-row mw-row-wrap' },
          ...Object.entries({ '': '全部', ...KB_KINDS }).map(([kind, label]) =>
            Btn({ type: 'button', key: kind, className: 'mw-toolbtn' + (filter === kind ? ' mw-on' : ''),
              onClick: () => setFilter(kind) }, label + ' ' + batch.plan.filter(x => !kind || x.kind === kind).length)),
          Span({ className: 'mw-grow' }),
          h(Button, { size: 'sm', onClick: () => setChoices(batch.plan.map(() => 'skip')) }, '全部跳过'),
          h(Button, { size: 'sm', onClick: () => setChoices(batch.plan.map(x => x.kind === 'new' ? 'add' : 'skip')) }, '仅选新增')),
        D({ className: 'mw-kb-preview mw-scroll' }, ...batch.plan.map((item, i) => {
          if (filter && filter !== item.kind) return null
          const row = batch.rows[i]
          const old = item.target && records.find(r => r.id === item.target)
          return D({ className: 'mw-kb-import-row', key: i },
            h('details', null,
              h('summary', { title: batch.labels[i] }, (row.date || '日期缺失') + '　' + (row.title || '未命名')),
              D({ className: 'mw-xs mw-muted' }, batch.labels[i]),
              old && h('strong', null, '库中正文'), old && D({ className: 'mw-kb-text' }, old.body),
              h('strong', null, '待导入正文'), D({ className: 'mw-kb-text' }, row.body)),
            Span({ className: 'mw-xs' }, KB_KINDS[item.kind], item.message && D({ className: 'mw-muted' }, item.message)),
            Sel({ className: 'mw-select', value: choices[i], 'aria-label': '第 ' + (i + 1) + ' 条处理方式',
              disabled: busy || ['duplicate','invalid'].includes(item.kind),
              onChange: e => setChoices(choices.map((v, j) => i === j ? e.target.value : v)) },
              Opt({ value: 'skip' }, '跳过'), Opt({ value: 'add' }, item.kind === 'new' ? '新增' : '另存一份'),
              item.target && Opt({ value: 'update' }, '更新已有')))
        })))))
}

function CollectMinutes({ meeting, onFlush, notify }) {
  const [busy, setBusy] = useState(false)
  async function collect() {
    setBusy(true)
    try {
      const params = { id: meeting.id, expectedRevision: await onFlush() }
      let result = await mwApi('knowledge.collect', params)
      if (result.status === 'conflict') {
        if (!window.confirm('知识库中已有「' + result.title + '」（' + result.date + '）。是否用当前决议更新这份纪要？原版本将保留在本机。')) return
        result = await mwApi('knowledge.collect', { ...params, replaceId: result.id, revision: result.revision })
      }
      notify(result.status === 'duplicate' ? '知识库已收录相同纪要。' : '已收录到会议知识库。')
    } catch (e) { notify(errorMessage(e), 'error') }
    finally { setBusy(false) }
  }
  return h(Button, { size: 'sm', tone: 'ghost', busy, onClick: collect, title: '收录会议名称、日期和当前会议决议正文' },
    h(Icon, { name: 'book' }), '收录到知识库')
}


/* ---- 67-knowledge.js ---- */
function knowledgeResults(records, query, { from, to, mode, scope, order, foldWidth }) {
  // Width folding keeps every UTF-16 offset valid in the original text.
  const fold = text => foldWidth ? text.replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0)) : text
  query = fold(query)
  const terms = [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))]
  const pattern = terms.length && new RegExp(terms.slice().sort((a,b) => b.length - a.length)
    .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi')
  const results = []
  for (const record of records) {
    if ((from && record.date < from) || (to && record.date > to)) continue
    const title = scope === 'body' ? '' : fold(record.title)
    const body = scope === 'title' ? '' : fold(record.body)
    const text = (title + '\n' + body).toLowerCase()
    if (terms.length && !terms[mode === 'any' ? 'some' : 'every'](term => text.includes(term))) continue
    const matches = value => pattern ? Array.from(value.matchAll(pattern), m => [m.index, m[0].length]) : []
    const heading = matches(title), content = matches(body)
    results.push({ record, heading, content, count: heading.length + content.length })
  }
  return results.sort((a, b) => {
    if (order === 'score' && a.count !== b.count) return b.count - a.count
    return a.record.date.localeCompare(b.record.date) * (order === 'asc' ? 1 : -1)
  })
}

function knowledgeText(value, hits, current, offset = 0) {
  if (!hits.length) return value
  const nodes = []
  let pos = 0
  hits.forEach(([index, length], i) => {
    nodes.push(value.slice(pos, index), h('mark', { key: i,
      className: current === i + offset ? 'mw-kb-hit' : undefined }, value.slice(index, index + length)))
    pos = index + length
  })
  nodes.push(value.slice(pos))
  return nodes
}

function KnowledgeDivider() {
  const handle = useRef(null)
  const [preferred, setPreferred] = useState(() => readViewSetting('knowledge.width', null))
  const [available, setAvailable] = useState(0)
  const [dragging, setDragging] = useState(false)
  useLayoutEffect(() => {
    const grid = handle.current.parentElement
    const measure = () => setAvailable(grid.clientWidth)
    const observer = new ResizeObserver(measure)
    observer.observe(grid)
    measure()
    return () => observer.disconnect()
  }, [])
  const min = 220
  const max = Math.max(min, available - 368)
  const initial = Math.max(260, Math.min(400, Math.round(available * 0.31)))
  const clamp = value => Math.round(Math.max(min, Math.min(max, value)))
  const width = clamp(preferred ?? initial)
  useLayoutEffect(() => {
    const grid = handle.current.parentElement
    grid.style.setProperty('--kb-width', width + 'px')
    return () => grid.style.removeProperty('--kb-width')
  }, [width])
  useEffect(() => {
    if (!dragging) writeViewSetting('knowledge.width', preferred)
  }, [preferred, dragging])
  return D({ ref: handle, className: 'mw-resizer mw-source-divider' + (dragging ? ' mw-dragging' : ''),
    role: 'separator', tabIndex: 0, 'aria-label': '调整纪要列表宽度', 'aria-orientation': 'vertical',
    'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': width,
    title: '拖动调整栏宽，双击恢复默认宽度',
    onPointerDown: e => {
      if (e.button !== 0 || !e.isPrimary) return
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      setDragging(true)
    },
    onPointerMove: e => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
      const grid = e.currentTarget.parentElement
      setPreferred(clamp(e.clientX - grid.getBoundingClientRect().left - grid.clientLeft - e.currentTarget.offsetWidth / 2))
    },
    onLostPointerCapture: () => setDragging(false),
    onDoubleClick: () => setPreferred(null),
    onKeyDown: e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
      e.preventDefault()
      setPreferred(clamp(width + (e.key === 'ArrowLeft' ? -20 : 20)))
    },
  })
}

function KnowledgeReader({ result, edit, remove, notify, onLookup, back, compact, full, toggleFull }) {
  const { record, heading, content, count } = result
  const lookup = useHistoryLookup()
  const [chosen, setChosen] = useState('')
  useEffect(() => {
    function update() {
      const sel = window.getSelection()
      const range = sel?.rangeCount && sel.getRangeAt(0)
      setChosen(range && scroll.current?.contains(range.commonAncestorContainer) ? sel.toString().trim() : '')
    }
    document.addEventListener('selectionchange', update)
    return () => document.removeEventListener('selectionchange', update)
  }, [])
  const [zoom, setZoom] = useViewSetting('zoom.knowledge', 100)
  const [current, setCurrent] = useState(0)
  const scroll = useRef(null)
  useReadingPosition('knowledge.' + record.id, scroll, !count)
  function center() {
    const el = scroll.current
    const hit = el.querySelector('.mw-kb-hit')
    if (hit) el.scrollTop += hit.getBoundingClientRect().top - el.getBoundingClientRect().top - el.clientHeight / 3
  }
  useLayoutEffect(center, [current, result])
  function jump(step) {
    if (count === 1) center()
    else setCurrent(i => (i + count + step) % count)
  }
  async function copy() {
    try { await navigator.clipboard.writeText(record.body); notify('已复制纪要正文。') }
    catch { notify('复制失败，请选中正文后复制。', 'error') }
  }
  return h(Fragment, null, D({ className: 'mw-kb-reader' },
    D({ className: 'mw-kb-tools mw-row mw-row-wrap' },
      compact && !full && h(IconButton, { icon: 'back', title: '返回纪要列表', onClick: back }),
      h(Button, { size: 'sm', tone: 'ghost', onClick: toggleFull,
        title: full ? '退出全屏阅读（Esc）' : '收起左栏，全屏阅读' },
        h(Icon, { name: full ? 'shrink' : 'expand' }), full ? '退出全屏' : '全屏阅读'),
      count > 0 && D({ className: 'mw-row' },
        Span({ className: 'mw-xs', role: 'status' }, (current + 1) + ' / ' + count),
        h(IconButton, { icon: 'chevronUp', title: '上一处', onClick: () => jump(-1) }),
        h(IconButton, { icon: 'chevronDown', title: '下一处', onClick: () => jump(1) })),
      Span({ className: 'mw-grow' }),
      Btn({ type: 'button', className: 'mw-toolbtn', disabled: !chosen, title: '选中文字后查历史',
        onMouseDown: e => e.preventDefault(), onClick: () => { onLookup(); lookup.show(chosen) } },
        h(Icon, { name: 'search', size: 14 }), '查历史'),
      h(ViewZoom, { label: '知识库正文', value: zoom, onChange: setZoom }),
      h(IconButton, { title: '复制正文', icon: 'copy', onClick: copy }),
      h(IconButton, { title: '编辑纪要', icon: 'edit', onClick: edit }),
      h(IconButton, { title: '删除纪要', icon: 'trash', onClick: remove })),
    D({ className: 'mw-scroll mw-kb-paper', ref: scroll },
      h('article', { style: { zoom: zoom / 100 } },
        h('h2', null, knowledgeText(record.title, heading, current)),
        D({ className: 'mw-muted mw-small' }, record.date + '　·　' + record.body.replace(/\s/g, '').length + ' 字'),
        D({ className: 'mw-kb-text' }, knowledgeText(record.body, content, current, heading.length))))),
    lookup.panel({ recordId: record.id }, notify))
}

const KB_DEFAULTS = { from: '', to: '', mode: 'all', scope: 'both', order: 'desc' }

function KnowledgeView({ notify }) {
  const shell = useRef(null)
  const width = usePanelWidth(shell)
  const compact = width > 0 && width < 720
  const [reading, setReading] = useViewSetting('knowledge.reading', false)
  const [lib, setLib] = useState(null)
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null)
  const [selected, select] = useViewSetting('knowledge.selection', '')
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(KB_DEFAULTS)
  const [expanded, setExpanded] = useState(false)
  const [reload, refresh] = useState(0)
  useEffect(() => {
    let active = true
    setError('')
    mwApi('knowledge.list').then(value => { if (active) setLib(value) })
      .catch(e => { if (active) setError(errorMessage(e)) })
    return () => { active = false }
  }, [reload])
  const results = useMemo(() => knowledgeResults(lib?.records || [], query, filters), [lib, query, filters])
  const result = results.find(x => x.record.id === selected) || results[0]
  const active = result?.record
  const list = useRef(null)
  const [full, setFull] = useState(false)
  const position = useRef(null)
  const toggleFull = useCallback(() => {
    // Keep the same part of a long document in view when lines reflow.
    const paper = shell.current.querySelector('.mw-kb-paper')
    if (paper) position.current = { paper, ratio: paper.scrollTop / paper.scrollHeight }
    setFull(value => !value)
  }, [])
  useLayoutEffect(() => {
    if (!position.current) return
    const { paper, ratio } = position.current
    paper.scrollTop = ratio * paper.scrollHeight
    position.current = null
  }, [full])
  useEffect(() => {
    if (!full || dialog) return
    function exit(event) {
      if (event.key === 'Escape' && !event.isComposing && !event.defaultPrevented) toggleFull()
    }
    document.addEventListener('keydown', exit)
    return () => document.removeEventListener('keydown', exit)
  }, [full, dialog, toggleFull])
  useLayoutEffect(() => {
    const el = list.current?.querySelector('[aria-current=true]')
    if (el) el.scrollIntoView({ block: 'nearest' })
  }, [active?.id, compact, reading, lib])
  function reset() { setQuery(''); setFilters(KB_DEFAULTS) }
  function done(value) {
    setDialog(null); setLib(value); setError('')
    if (value.selected) { select(value.selected); reset(); setReading(true) }
    notify(value.count ? '已导入 ' + value.count + ' 份纪要。' : '纪要已保存。')
  }
  async function remove() {
    if (!window.confirm('从知识库删除「' + active.title + '」（' + active.date + '）？此操作无法在界面中撤销，不影响原会议。')) return
    try {
      setLib(await mwApi('knowledge.delete', { revision: lib.revision, id: active.id }))
      setFull(false); select(''); setReading(false); notify('已从知识库删除。')
    } catch (e) { setError(errorMessage(e)) }
  }
  function control(key, label, options) {
    const props = { 'aria-label': label, title: label, value: filters[key],
      onChange: e => { setFilters({ ...filters, [key]: e.target.value }); setReading(false) } }
    return options ? Sel({ ...props, className: 'mw-select' }, ...Object.entries(options).map(([value, text]) =>
      Opt({ key: value, value }, text))) : Inp({ ...props, type: 'date', className: 'mw-input' })
  }
  const filtered = query.trim() || Object.keys(KB_DEFAULTS).some(k => filters[k] !== KB_DEFAULTS[k])
  const hits = results.reduce((sum, row) => sum + row.count, 0)
  return D({ className: full ? 'mw-kb mw-kb-full' : 'mw-kb', ref: shell },
    D({ className: 'mw-kb-head mw-row mw-row-wrap' },
      h('h1', { className: 'mw-page-title' }, '会议知识库'),
      Span({ className: 'mw-muted mw-small mw-grow' }, lib && lib.records.length + ' 份纪要'),
      h(IconButton, { icon: 'refresh', title: '刷新知识库', onClick: () => refresh(i => i + 1) }),
      h(Button, { disabled: !lib, onClick: () => setDialog('import') }, h(Icon, { name: 'upload' }), '导入 JSON'),
      h(Button, { disabled: !lib, tone: 'primary', onClick: () => setDialog('new') }, h(Icon, { name: 'plus' }), '新增纪要')),
    error && h(Notice, { tone: 'error' }, error),
    lib && D({ className: 'mw-kb-filters mw-row mw-row-wrap' },
      D({ className: 'mw-kb-search' }, h(Icon, { name: 'search' }),
        Inp({ type: 'search', className: 'mw-input', 'aria-label': '搜索会议知识库', placeholder: '搜索会议名称、正文，多个关键词用空格分隔',
          value: query, onChange: e => { setQuery(e.target.value); setReading(false) } })),
      control('order', '排序', { desc: '日期从新到旧', asc: '日期从旧到新', score: '匹配次数优先' }),
      Btn({ type: 'button', className: 'mw-btn', 'aria-expanded': expanded, onClick: () => setExpanded(!expanded) },
        h(Icon, { name: 'filter' }), expanded ? '收起筛选' : '筛选'),
      filtered && h(Button, { tone: 'ghost', onClick: reset }, '清空'),
      expanded && D({ className: 'mw-row mw-row-wrap', style: { width: '100%' } },
        control('scope', '搜索范围', { both: '名称和正文', title: '仅名称', body: '仅正文' }),
        control('mode', '多关键词', { all: '同时包含', any: '包含任意一个' }),
        control('from', '开始日期'), '至', control('to', '结束日期'),
        filters.from && filters.to && filters.from > filters.to && Span(null, '开始日期应早于或等于结束日期'))),
    !lib && !error && h(Spinner),
    lib && !lib.records.length && h(EmptyState, { title: '还没有历史纪要' }, '导入 JSON 文件，或从会议纪要输出页面收录正式纪要。'),
    lib?.records.length > 0 && D({ className: 'mw-kb-grid' },
      (!compact || !reading || !active) && D({ className: 'mw-kb-list' },
        D({ className: 'mw-kb-tools mw-small mw-muted' }, results.length + ' 份纪要' + (query.trim() ? ' · ' + hits + ' 处匹配' : '')),
        D({ className: 'mw-scroll', ref: list }, ...results.map(({ record, content, count, heading }) => {
          const start = Math.max(0, (content[0]?.[0] || 0) - 22)
          const excerpt = record.body.slice(start, start + 105)
          const marks = content.filter(([pos]) => pos >= start && pos < start + 105).map(([pos, len]) => [pos - start, len])
          return Btn({ type: 'button', key: record.id, className: 'mw-kb-row', 'aria-current': record === active,
            onClick: () => { select(record.id); setReading(true) } },
            D({ className: 'mw-row mw-xs mw-muted' }, Span({ className: 'mw-grow' }, record.date), count > 0 && Span(null, count + ' 处')),
            h('strong', null, knowledgeText(record.title, heading)),
            D({ className: 'mw-small mw-muted' }, start > 0 && '…', knowledgeText(excerpt, marks)))
        }))),
      !compact && active && h(KnowledgeDivider),
      !active ? h(EmptyState, { title: '没有匹配的纪要', action: h(Button, { onClick: reset }, '清空搜索条件') }) :
        (full || !compact || reading) && h(KnowledgeReader, { key: JSON.stringify([active.id, query, filters.scope, filters.mode]),
          result, notify, compact, full, toggleFull, onLookup: () => setReading(true), back: () => setReading(false), edit: () => setDialog(active), remove })),
    dialog === 'import' ? h(KnowledgeImport, { records: lib.records, onClose: () => setDialog(null), onDone: done }) :
      dialog && h(KnowledgeEdit, { record: dialog === 'new' ? null : dialog, revision: lib.revision, onClose: () => setDialog(null), onDone: done }))
}


/* ---- 68-history.js ---- */
// Selection searches stay in memory. Only the pane width is a local preference.
function historyResults(records, query, origin, order = 'desc') {
  if (!query.trim()) return []
  const { recordId, meetingId, title, date } = origin
  const others = records.filter(row => {
    if (recordId) return row.id !== recordId
    if (row.sourceMeetingId) return row.sourceMeetingId !== meetingId
    // Older imports may predate sourceMeetingId. Use the library's date/title key.
    return row.date !== date || !title || row.title.trim() !== title.trim()
  })
  return knowledgeResults(others, query, { scope: 'both', mode: 'all', order, foldWidth: true })
}

function historyParagraphs({ record, heading, content }) {
  const rows = []
  let section = '', index = 0
  for (const line of record.body.matchAll(/[^\r\n]+/g)) {
    if (index >= content.length) break
    const text = line[0]
    const isHeading = /^\s*(?:#{1,3}\s+|[一二三四五六七八九十百]+、|第[一二三四五六七八九十百\d]+[章节])/.test(text)
    if (isHeading) section = text.trim()
    const first = index
    const hits = []
    while (index < content.length && content[index][0] < line.index + text.length) {
      const [pos, length] = content[index++]
      hits.push([pos - line.index, length])
    }
    if (hits.length) rows.push({ text, section: isHeading ? '' : section, hits, first: heading.length + first })
  }
  return rows
}

function useHistoryLookup() {
  const [request, setRequest] = useState(null)
  function show(value) {
    const text = value?.trim().replace(/\s+/g, ' ')
    if (text) setRequest({ text })
  }
  const close = useCallback(() => setRequest(null), [])
  return { show, close, open: !!request, panel: (origin, notify) =>
    request && h(HistoryPane, { key: 'lookup', request, origin, notify, close }) }
}

function HistoryPane({ request, origin, notify, close }) {
  const pane = useRef(null)
  const [width, setWidth] = useViewSetting('history.width', 420)
  const [available, setAvailable] = useState(0)
  const [text, setText] = useState(request.text)
  const [queries, setQueries] = useState({ list: [], at: -1 })
  const [order, setOrder] = useState('desc')
  const [serial, setSerial] = useState(0)
  const max = Math.max(320, available - 440)
  const clamp = value => Math.round(Math.max(320, Math.min(max, value)))
  const drawer = available > 0 && available < 800
  useLayoutEffect(() => {
    const parent = pane.current.parentElement
    const measure = () => setAvailable(parent.clientWidth)
    const observer = new ResizeObserver(measure)
    observer.observe(parent)
    measure()
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    function escape(event) {
      if (event.key !== 'Escape' || event.isComposing || event.target.closest?.('[role=dialog]')) return
      event.preventDefault()
      event.stopPropagation()
      close()
    }
    document.addEventListener('keydown', escape, true)
    return () => document.removeEventListener('keydown', escape, true)
  }, [close])

  function search(value) {
    const q = value.trim().replace(/\s+/g, ' ')
    if (!q) return
    setText(q)
    setQueries(prev => {
      if (q === prev.list[prev.at]) return prev
      const list = [...prev.list.slice(0, prev.at + 1), q].slice(-30)
      return { list, at: list.length - 1 }
    })
    setSerial(n => n + 1)
  }
  useLayoutEffect(() => search(request.text), [request])
  function move(step) {
    const at = queries.at + step
    setText(queries.list[at])
    setQueries({ ...queries, at })
    setSerial(n => n + 1)
  }
  const query = queries.list[queries.at]
  return h('aside', { className: 'mw-lookup' + (drawer ? ' mw-lookup-drawer' : ''), ref: pane,
    'aria-label': '查历史', style: { width: drawer ? 'min(100%, 420px)' : clamp(width) } },
    !drawer && D({ className: 'mw-lookup-edge', role: 'separator', tabIndex: 0, 'aria-orientation': 'vertical',
      'aria-label': '调整历史查询面板宽度', 'aria-valuemin': 320, 'aria-valuemax': max, 'aria-valuenow': clamp(width),
      onPointerDown: e => { if (e.button === 0) { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId) } },
      onPointerMove: e => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) setWidth(clamp(pane.current.getBoundingClientRect().right - e.clientX))
      },
      onDoubleClick: () => setWidth(420),
      onKeyDown: e => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
        e.preventDefault()
        setWidth(clamp(clamp(width) + (e.key === 'ArrowLeft' ? 20 : -20)))
      } }),
    D({ className: 'mw-lookup-head' },
      D({ className: 'mw-row' }, h(Icon, { name: 'book', size: 17 }), h('strong', null, '查历史'),
        Span({ className: 'mw-muted mw-xs mw-grow' }, '会议知识库'),
        h(IconButton, { icon: 'chevronLeft', title: '上次查询', disabled: queries.at <= 0, onClick: () => move(-1) }),
        h(IconButton, { icon: 'chevronRight', title: '下次查询', disabled: queries.at >= queries.list.length - 1, onClick: () => move(1) }),
        h(IconButton, { icon: 'close', title: '关闭查历史', onClick: close })),
      h('form', { className: 'mw-row', onSubmit: e => { e.preventDefault(); search(text) } },
        Inp({ type: 'search', className: 'mw-input mw-grow', 'aria-label': '历史纪要关键词', placeholder: '多个关键词用空格隔开',
          value: text, onChange: e => setText(e.target.value) }),
        h(Button, { type: 'submit', tone: 'primary', disabled: !text.trim() }, '查询'))),
    query && h(HistoryMatches, { key: serial, query, origin, order, setOrder, notify }))
}

function HistoryMatches({ query, origin, order, setOrder, notify }) {
  const [records, setRecords] = useState(null)
  const [error, setError] = useState('')
  const [limit, setLimit] = useState(20)
  const [reading, setReading] = useState(null)
  const list = useRef(null)
  useEffect(() => {
    const controller = new AbortController()
    mwApi('knowledge.list', {}, controller.signal)
      .then(data => { if (!controller.signal.aborted) setRecords(data.records) })
      .catch(e => { if (!controller.signal.aborted) setError(errorMessage(e)) })
    return () => controller.abort()
  }, [])
  const results = useMemo(() => historyResults(records || [], query, origin, order),
    [records, query, origin.meetingId, origin.title, origin.date, origin.recordId, order])
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); notify('已复制原文。') }
    catch { notify('复制失败，请选中原文后复制。', 'error') }
  }
  if (error) return h(Notice, { tone: 'error' }, error)
  if (!records) return h(Spinner)
  if (!results.length) return h(EmptyState, { title: '未找到其他匹配纪要' },
    '请缩短关键词。多个词须全部出现在同一篇的会议名称或正文中。')
  const index = reading ? results.findIndex(r => r.record.id === reading.id) : -1
  function read(i, hit = 0) { setReading({ id: results[i].record.id, hit }) }
  return h(Fragment, null,
    D({ className: 'mw-lookup-results', hidden: index >= 0 },
      D({ className: 'mw-lookup-strip mw-row' },
        Span({ className: 'mw-grow mw-small mw-muted', role: 'status' },
          results.length + ' 份纪要 · ' + results.reduce((n, r) => n + r.count, 0) + ' 处匹配'),
        Sel({ className: 'mw-select', 'aria-label': '历史结果排序', value: order,
          onChange: e => { setOrder(e.target.value); list.current.scrollTop = 0 } },
          Opt({ value: 'desc' }, '最近优先'), Opt({ value: 'asc' }, '最早优先'), Opt({ value: 'score' }, '匹配次数优先'))),
      D({ className: 'mw-scroll', ref: list },
        ...results.slice(0, limit).map((row, i) => h(HistoryGroup, { key: row.record.id, row, open: hit => read(i, hit) })),
        results.length > limit && h(Button, { tone: 'ghost', onClick: () => setLimit(n => n + 20) }, '加载更多纪要'))),
    index >= 0 && h(HistoryArticle, { key: reading.id, row: results[index], first: reading.hit, copy,
      back: () => setReading(null), previous: index > 0 ? () => read(index - 1) : null,
      next: index + 1 < results.length ? () => read(index + 1) : null }))
}

function HistoryGroup({ row, open }) {
  const [expanded, setExpanded] = useState(false)
  const paragraphs = useMemo(() => historyParagraphs(row), [row])
  return h('section', { className: 'mw-lookup-group' },
    D({ className: 'mw-row mw-xs mw-muted' }, Span({ className: 'mw-grow' }, row.record.date), row.count + ' 处匹配'),
    Btn({ type: 'button', className: 'mw-lookup-title', onClick: () => open(0) }, knowledgeText(row.record.title, row.heading)),
    !paragraphs.length && D({ className: 'mw-small mw-muted' }, '匹配会议名称'),
    ...paragraphs.slice(0, expanded ? undefined : 2).map(p =>
      h(HistoryExcerpt, { key: p.first, paragraph: p, open })),
    D({ className: 'mw-row' }, paragraphs.length > 2 && h(Button, { tone: 'ghost', size: 'sm', onClick: () => setExpanded(!expanded) },
      expanded ? '收起段落' : '展开其余 ' + (paragraphs.length - 2) + ' 段'),
      Span({ className: 'mw-grow' }),
      h(Button, { tone: 'ghost', size: 'sm', onClick: () => open(0) }, '查看全文', h(Icon, { name: 'chevronRight' }))))
}

function HistoryExcerpt({ paragraph, open }) {
  const { text, hits, first, section } = paragraph
  const [more, setMore] = useState(false)
  const short = text.length > 300 && !more
  const start = short ? Math.max(0, hits[0][0] - 90) : 0
  const end = short ? Math.min(text.length, start + Math.max(260, hits[0][1] + 120)) : text.length
  const visible = hits.filter(([i]) => i < end).map(([i, n]) => [i - start, Math.min(n, end - i)])
  return D({ className: 'mw-lookup-excerpt' },
    section && D({ className: 'mw-xs mw-muted' }, section),
    D({ className: 'mw-lookup-body' }, start > 0 && '…', knowledgeText(text.slice(start, end), visible), end < text.length && '…'),
    D({ className: 'mw-row' },
      short && h(Button, { size: 'sm', tone: 'ghost', onClick: () => setMore(true) }, '展开完整段落'),
      Span({ className: 'mw-grow' }),
      h(Button, { size: 'sm', tone: 'ghost', onClick: () => open(first) }, '定位原文')))
}

function HistoryArticle({ row, first, back, previous, next, copy }) {
  const [hit, setHit] = useState(first)
  const paper = useRef(null)
  function center() {
    const el = paper.current
    const mark = el.querySelector('.mw-kb-hit')
    if (mark) el.scrollTop += mark.getBoundingClientRect().top - el.getBoundingClientRect().top - el.clientHeight / 3
  }
  useLayoutEffect(center, [hit])
  const step = n => row.count === 1 ? center() : setHit((hit + n + row.count) % row.count)
  return h(Fragment, null,
    D({ className: 'mw-row mw-lookup-strip' },
      h(Button, { tone: 'ghost', size: 'sm', onClick: back }, h(Icon, { name: 'back' }), '返回结果'),
      Span({ className: 'mw-grow' }), Span({ className: 'mw-small' }, (hit + 1) + ' / ' + row.count),
      h(IconButton, { icon: 'chevronUp', title: '上一处匹配', onClick: () => step(-1) }),
      h(IconButton, { icon: 'chevronDown', title: '下一处匹配', onClick: () => step(1) })),
    h('article', { className: 'mw-scroll', ref: paper },
      Span({ className: 'mw-muted mw-small' }, row.record.date),
      h('h3', null, knowledgeText(row.record.title, row.heading, hit)),
      D({ className: 'mw-lookup-body' }, knowledgeText(row.record.body, row.content, hit, row.heading.length))),
    D({ className: 'mw-row mw-lookup-strip' },
      h(Button, { size: 'sm', tone: 'ghost', disabled: !previous, onClick: previous }, '上一场'),
      h(Button, { size: 'sm', tone: 'ghost', disabled: !next, onClick: next }, '下一场'),
      Span({ className: 'mw-grow' }),
      h(Button, { size: 'sm', tone: 'ghost', onClick: () => copy(row.record.body) }, '复制全文')))
}


/* ---- 69-import.js ---- */
function addDaysToDateString(value, days) {
  const d = new Date(`${value}T00:00:00`)
  d.setDate(d.getDate() + days)
  return localDateStr(d)
}

function occurrenceKey(o) { return `${o.uid}|${o.occurrenceId}` }

const IMPORT_STATES = {
  new: ['可导入', 'green'], changed: ['有变更', 'orange'],
  imported: ['已导入', 'gray'], cancelled: ['已取消', 'gray'],
}

function importTime(item) {
  const end = item.endDate && item.endDate !== item.startDate ? fmtShortDate(item.endDate) : ''
  if (item.allDay) return end ? '全天至 ' + end : '全天'
  return [item.startTime || '时间待定', [end, item.endTime].filter(Boolean).join(' ')].filter(Boolean).join('–')
}

function CalendarChanges({ item }) {
  if (!item.changes?.length) return D({ className: 'mw-small mw-muted' }, '该日程已恢复。')
  return D({ className: 'mw-change-list' }, item.changes.map(c =>
    D({ key: c.field }, Span({ className: 'mw-muted' }, c.label),
      h('del', null, c.from || '空'), Span(null, '→'), Span(null, c.to || '空'))))
}

function ImportTitle({ item }) {
  const title = item.title || '未命名会议'
  return Span({ className: 'mw-import-text' },
    h('strong', { title }, title),
    item.location && Span({ className: 'mw-import-meta', title: item.location }, item.location),
    item.recurring && Span({ className: 'mw-small mw-muted' }, '周期会议'))
}

function ImportRow({ item, checked, onCheck, onUpdate, onOpen, disabled }) {
  const [label, tone] = IMPORT_STATES[item.importStatus]
  const title = item.title || '未命名会议'
  const selectable = item.importStatus === 'new'
  return D({ className: 'mw-import-row', 'data-checked': checked },
    h(selectable ? 'label' : 'div', { className: 'mw-import-main' },
      selectable ? Inp({ type: 'checkbox', checked, disabled, 'aria-label': '选择 ' + title,
        onChange: e => onCheck(e.target.checked) }) : Span({ className: 'mw-import-marker' },
        h(Icon, { name: item.importStatus === 'changed' ? 'refresh' : item.cancelled ? 'close' : 'check', size: 14 })),
      Span({ className: 'mw-import-time' }, importTime(item)),
      h(ImportTitle, { item })),
    D({ className: 'mw-import-actions' },
      h(Badge, { tone }, label),
      item.importStatus === 'changed' && h(Button, { size: 'sm', onClick: onUpdate, disabled }, '核对变更'),
      item.existingMeetingId && h(Button, { size: 'sm', tone: 'ghost', disabled, onClick: () => onOpen(item.existingMeetingId, 'info') },
        '打开', h(Icon, { name: 'chevronRight', size: 13 }))),
    item.description && h('details', { className: 'mw-import-description' },
      h('summary', null, '日程说明'), D({ className: 'mw-wrap' }, item.description)))
}

function ImportView({ coremail, onRefreshSummaries, onOpenMeeting, onGo }) {
  const today = localDateStr()
  const [source, setSource] = useState(!coremail?.hasSecret ? 'ics-file' : 'coremail')
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(() => addDaysToDateString(today, (Number(coremail?.defaultRangeDays) || 30) - 1))
  const [file, setFile] = useState(null)
  const [pasted, setPasted] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState(null)
  const [selected, setSelected] = useState(new Set())
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [review, setReview] = useState(null)
  const fileInput = useRef(null)
  const page = useRef(null)
  const isFile = source === 'ics-file'
  const invalid = !from || !to || from > to
  const items = preview?.occurrences || []
  const validation = preview?.validation
  const search = query.trim().toLowerCase()
  const matches = items.filter(o => !search || [o.title, o.location].some(v => v?.toLowerCase().includes(search)))
  const visible = matches.filter(o => status === 'all' || o.importStatus === status)
  const available = visible.filter(o => o.importStatus === 'new')
  const chosen = items.filter(o => selected.has(occurrenceKey(o)) && o.importStatus === 'new')
  const hidden = chosen.length - available.filter(o => selected.has(occurrenceKey(o))).length
  const days = new Map()
  for (const item of visible) {
    if (!days.has(item.startDate)) days.set(item.startDate, [])
    days.get(item.startDate).push(item)
  }
  function reset() {
    setFeedback(''); setPreview(null); setSelected(new Set()); setError(''); setQuery(''); setStatus('all')
  }
  function range(start, end) {
    if (start === from && end === to) return
    setFrom(start); setTo(end); reset()
  }
  function check(list, value) {
    setSelected(prev => {
      const next = new Set(prev)
      for (const o of list) {
        if (value) next.add(occurrenceKey(o))
        else next.delete(occurrenceKey(o))
      }
      return next
    })
  }
  async function read(input = file) {
    if (busy || invalid) return
    reset()
    setBusy('read')
    try {
      let value
      if (isFile) {
        if (!input) throw new Error('请选择 ICS 文件或粘贴日历文本。')
        const text = input instanceof File ? await readFileAsText(input) : input.text
        if (!text?.trim()) throw new Error('日历内容为空，请重新选择文件或粘贴文本。')
        value = await mwApi('ics.preview', { icsText: text, fileName: input.name, from, to })
      } else value = await mwApi('coremail.fetch', { from, to, query: '' })
      setPreview(value)
    } catch (e) { setError(errorMessage(e)) }
    finally { setBusy('') }
  }
  function chooseFile(input) {
    if (!input || busy) return
    reset()
    setFile(input)
    if (!invalid) void read(input)
  }
  async function commit() {
    if (busy || !review) return
    const change = review.change
    const list = change ? [change] : chosen
    if (!list.length) return
    setFeedback('')
    setBusy('commit')
    setError('')
    try {
      const result = await mwApi('import.commit', {
        occurrences: list, selectedKeys: list.map(occurrenceKey), sourceKind: source, applyChanges: !!change,
      })
      const imported = new Map([...result.created, ...result.updated].map(m => [m.key, m.id]))
      for (const skipped of result.skipped) {
        if (skipped.reason === 'already_imported') imported.set(skipped.key, skipped.meetingId)
      }
      setPreview(prev => ({ ...prev, occurrences: prev.occurrences.map(o => {
        const id = imported.get(occurrenceKey(o))
        return id ? { ...o, importStatus: 'imported', existingMeetingId: id, changes: [] } : o
      }) }))
      if (!change) setSelected(new Set())
      const kept = result.updated[0]?.manualProtected || []
      if (change && result.updated.length) {
        setFeedback(kept.length ? '已更新日历，保留手动修改的字段：' + kept.map(c => c.label).join('、') : '已更新会议，原始记录和纪要已保留。')
      } else if (!change && result.created.length) setFeedback('已导入 ' + result.created.length + ' 场会议。')
      if (result.skipped.length) setError(result.skipped.length + ' 条日程状态已变化，已跳过。请重新读取后核对。')
      try { await onRefreshSummaries() }
      catch { setError('导入操作已完成，会议列表刷新失败。请重新打开工作台查看。') }
    } catch (e) { setError(errorMessage(e)) }
    finally { setBusy(''); setReview(null); page.current?.scrollTo({ top: 0 }) }
  }
  const openSettings = () => onGo('settings', { section: 'coremail' })
  const connection = !coremail?.hasSecret ? '尚未配置连接' : coremail.lastTest?.ok ? '最近连接测试成功' :
    coremail.lastTest?.at ? '最近连接测试失败' : '已保存凭据，尚未测试'
  const action = (name, icon, onClick, primary = false) => h(Button, {
    size: 'sm', disabled: !!busy, tone: primary ? 'primary' : '', onClick,
  }, h(Icon, { name: icon }), name)
  const readButton = h(Button, { tone: 'primary', busy: busy === 'read', disabled: !!busy || invalid,
    onClick: () => read() }, !busy && h(Icon, { name: 'refresh' }),
    isFile ? '重新解析' : preview ? '重新读取' : '读取日历')
  return D({ className: 'mw-import' },
    D({ className: 'mw-import-scroll mw-scroll', ref: page },
      D({ className: 'mw-import-inner' },
        D({ className: 'mw-page-head' },
          D({ className: 'mw-grow' }, h('h1', { className: 'mw-page-title' }, '日历导入'),
            P({ className: 'mw-page-sub' }, '先预览日程，确认后只导入勾选的会议。')),
          h(Button, { size: 'sm', tone: 'ghost', disabled: !!busy, onClick: openSettings }, h(Icon, { name: 'settings' }), '连接设置')),
        D({ className: 'mw-import-setup' },
          D({ className: 'mw-row mw-row-wrap' },
            D({ className: 'mw-import-switch', role: 'group', 'aria-label': '日历来源' },
              ...[['coremail', 'Coremail', 'calendar'], ['ics-file', 'ICS 文件', 'upload']].map(([id, label, icon]) =>
                Btn({ key: id, type: 'button', disabled: !!busy, 'aria-pressed': id === source,
                  onClick: () => { if (id !== source) { reset(); setSource(id) } } }, h(Icon, { name: icon }), label))),
            !isFile && Span({ className: 'mw-connection', title: coremail?.lastTest?.message },
              h(Icon, { name: coremail?.lastTest?.ok ? 'check' : 'info' }), connection)),
          D({ className: 'mw-import-range' },
            D({ className: 'mw-import-dates' },
              Inp({ type: 'date', className: 'mw-input', 'aria-label': '开始日期', disabled: !!busy, value: from, onChange: e => range(e.target.value, to) }),
              Span({ className: 'mw-muted' }, '至'),
              Inp({ type: 'date', className: 'mw-input', 'aria-label': '结束日期', disabled: !!busy, value: to, onChange: e => range(from, e.target.value) })),
            D({ className: 'mw-row mw-gap4' }, ...[1, 7, 30].map(n =>
              Btn({ key: n, type: 'button', disabled: !!busy, className: 'mw-btn mw-btn-sm mw-btn-ghost',
                'aria-pressed': from === today && to === addDaysToDateString(today, n - 1),
                onClick: () => range(today, addDaysToDateString(today, n - 1)) }, n === 1 ? '今天' : '未来 ' + n + ' 天'))),
            !isFile && coremail?.hasSecret && readButton),
          invalid && D({ role: 'alert', className: 'mw-range-error' }, !from || !to ? '请补全起止日期。' : '开始日期不能晚于结束日期。'),
          !isFile && !coremail?.hasSecret && D({ className: 'mw-import-connect' },
            Span({ className: 'mw-grow' }, '请先连接 Coremail 或 CalDAV 日历，也可直接使用 ICS 文件。'),
            action('配置连接', 'settings', openSettings, true)),
          isFile && D({ className: 'mw-import-file', 'data-drag': dragging, 'data-loaded': !!file,
            onDragOver: e => { e.preventDefault(); if (!busy) setDragging(true) },
            onDragLeave: e => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false) },
            onDrop: e => {
              e.preventDefault(); setDragging(false)
              if (busy) return
              if (e.dataTransfer.files.length !== 1) { setError('请每次拖入一个 ICS 文件。'); return }
              chooseFile(e.dataTransfer.files[0])
            } },
            Inp({ type: 'file', ref: fileInput, accept: '.ics,text/calendar', hidden: true,
              onChange: e => { const input = e.target.files?.[0]; e.target.value = ''; chooseFile(input) } }),
            D({ className: 'mw-import-filename' }, h(Icon, { name: 'calendar', size: file ? 17 : 26 }),
              Span({ className: 'mw-ellipsis', title: file?.name }, file?.name || '拖入 .ics 文件，或选择本地文件')),
            D({ className: 'mw-row mw-row-wrap' },
              action(file ? '更换文件' : '选择文件', 'upload', () => fileInput.current.click(), !file),
              action('粘贴文本', 'edit', () => setPasted(typeof file?.text === 'string' ? file.text : '')),
              file && readButton))),
        feedback && D({ className: 'mw-notice mw-row', role: 'status' }, h(Icon, { name: 'check' }),
          Span({ className: 'mw-grow' }, feedback), h(IconButton, { icon: 'close', title: '关闭提示', onClick: () => setFeedback('') })),
        error && D({ className: 'mw-notice error', role: 'alert' }, error),
        busy === 'read' && D({ className: 'mw-import-empty', role: 'status' }, h(Spinner), '正在读取并核对日程…'),
        !preview && !busy && !error && !isFile && coremail?.hasSecret &&
          D({ className: 'mw-import-empty' }, h(Icon, { name: 'calendar', size: 28 }), '选择日期范围，点击「读取日历」预览日程。'),
        preview && D({ className: 'mw-import-results' },
          D({ className: 'mw-row mw-row-wrap' }, h('h2', null, '日程预览'),
            Span({ className: 'mw-small mw-muted', role: 'status' },
              (validation ? '原始事件 ' + validation.returned + ' 条 · 解析 ' + validation.parsed + ' 条 · ' : '') + '范围内 ' + items.length + ' 场')),
          validation && !validation.ok && h(Notice, { tone: 'warn' }, validation.message),
          items.length ? h(Fragment, null,
            D({ className: 'mw-import-filters' },
              D({ className: 'mw-row mw-row-wrap mw-gap4' }, ...[['all', '全部'], ...Object.entries(IMPORT_STATES).map(([k, v]) => [k, v[0]])].map(([key, label]) =>
                Btn({ type: 'button', key, className: 'mw-btn mw-btn-sm mw-btn-ghost', 'aria-pressed': key === status,
                  onClick: () => setStatus(key) }, label, ' ', key === 'all' ? matches.length : matches.filter(o => o.importStatus === key).length))),
              D({ className: 'mw-import-search' }, h(Icon, { name: 'search' }),
                Inp({ type: 'search', className: 'mw-input', 'aria-label': '搜索日程', placeholder: '搜索会议或地点', value: query, onChange: e => setQuery(e.target.value) }))),
            ...[...days].map(([day, events]) => D({ key: day, className: 'mw-import-day' },
              D({ className: 'mw-import-day-title' }, fmtDateCN(day, true), Span(null, events.length + ' 场')),
              ...events.map(item => h(ImportRow, { key: occurrenceKey(item), item, checked: selected.has(occurrenceKey(item)),
                disabled: !!busy, onCheck: value => check([item], value), onUpdate: () => setReview({ change: item }), onOpen: onOpenMeeting })))),
            !visible.length && D({ className: 'mw-import-empty' }, '没有符合筛选条件的日程',
              h(Button, { size: 'sm', onClick: () => { setQuery(''); setStatus('all') } }, '重置筛选'))) :
            D({ className: 'mw-import-empty' }, '所选日期范围内没有日程，请调整日期后重新读取。')))),
    preview && items.length > 0 && D({ className: 'mw-import-footer' },
      D({ className: 'mw-import-inner mw-row mw-row-wrap' },
        h(Button, { size: 'sm', disabled: !!busy || !available.length, onClick: () => check(available, true) }, '全选当前可导入'),
        h(Button, { size: 'sm', tone: 'ghost', disabled: !!busy || !chosen.length, onClick: () => setSelected(new Set()) }, '清空选择'),
        Span({ className: 'mw-grow' }),
        Span({ className: 'mw-small mw-muted', role: 'status' }, '已选 ' + chosen.length + ' 场' + (hidden ? '，其中 ' + hidden + ' 场不在当前结果中' : '')),
        h(Button, { tone: 'primary', disabled: !chosen.length || !!busy, onClick: () => setReview({}) }, '核对并导入', h(Icon, { name: 'chevronRight' })))),
    pasted !== null && h(Modal, { title: '粘贴 ICS 文本', width: 560, onClose: () => setPasted(null),
      footer: h(Button, { tone: 'primary', disabled: !pasted.trim(), onClick: () => {
        chooseFile({ text: pasted, name: '粘贴的 ICS 文本' }); setPasted(null)
      } }, invalid ? '使用文本' : '预览日程') },
      TA({ autoFocus: true, className: 'mw-textarea mw-mono', rows: 10, 'aria-label': 'ICS 文本', placeholder: 'BEGIN:VCALENDAR',
        value: pasted, onChange: e => setPasted(e.target.value) })),
    review && h(Modal, { title: review.change ? '核对日历变更' : '确认导入 ' + chosen.length + ' 场会议', width: 540,
      onClose: busy ? undefined : () => setReview(null),
      footer: D({ className: 'mw-row' },
        h(Button, { disabled: !!busy, onClick: () => setReview(null) }, '取消'),
        h(Button, { tone: 'primary', busy: busy === 'commit', onClick: commit }, review.change ? '应用变更' : '确认导入')) },
      validation && !validation.ok && h(Notice, { tone: 'warn' }, validation.message),
      review.change ? D({ className: 'mw-import-review' },
        h('strong', null, review.change.existingTitle || review.change.title),
        h(CalendarChanges, { item: review.change }),
        Span({ className: 'mw-small mw-muted' }, '仅更新未手动修改的字段，会议记录、纪要和个人跟进保持不变。')) :
        chosen.map(o => D({ key: occurrenceKey(o), className: 'mw-import-review' },
          h(ImportTitle, { item: o }),
          Span({ className: 'mw-small mw-muted' }, [fmtDateCN(o.startDate, true), importTime(o)].filter(Boolean).join(' · '))))))
}


/* ---- 70-settings-import.js ---- */
const SETTINGS_SECTIONS = [
  ['coremail', 'Coremail 连接', 'calendar', '连接'],
  ['publication', '默认发布信息', 'followup', '发布'],
  ['ai', 'AI 写作偏好', 'sparkles', 'AI 写作'],
  ['template', 'Word 模板', 'copy', '模板'],
  ['sync', '远程同步', 'refresh', '同步'],
  ['data', '数据、快照与导出', 'folder', '数据与快照'],
]

function SettingsGroup({ title, hint, action, children }) {
  return h('section', { className: 'mw-pref-group' },
    D({ className: 'mw-pref-line' },
      D({ className: 'mw-grow' }, h('h3', null, title), hint && h('p', null, hint)), action),
    children)
}

function SettingsView({ sync = {}, setSync, workspace, templates, models, coremail, defaults, dataDir, loadWarnings, updateWorkspace, refreshData, initialSection, leaveRef }) {
  const [section, setSection] = useState(() => SETTINGS_SECTIONS.some(([id]) => id === initialSection) ? initialSection : 'coremail')
  const [drafts, setDrafts] = useState({})
  const [rewriteMode, setRewriteMode] = useState('polish')
  const [busy, setBusy] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [manual, setManual] = useState(coremail.provider === 'ics-url' && (coremail.hasSecret || coremail.reconnect))
  const upload = useRef(null)
  const scroll = useRef(null)
  const settings = workspace.settings
  const ai = settings.ai
  const saved = {
    coremail: {
      provider: coremail.provider, serverUrl: coremail.serverUrl || '', calendarUrl: coremail.calendarUrl || '',
      account: coremail.account || '', authType: coremail.authType, defaultRangeDays: String(coremail.defaultRangeDays || 30), secret: '',
    },
    publication: settings.defaultPublication,
    ai: { ...ai, apiKey: '' },
    sync: { account: sync.account || '', secret: '', phrase: '', confirm: '', folder: sync.folder || 'MeetingWorkbench', mode: 'local', switching: false, changingFolder: false },
    data: { exportDir: settings.exportDir || '' },
  }
  const draft = drafts[section] || saved[section]
  const dirty = !!drafts[section]
  const pending = Object.keys(drafts).length > 0
  useLayoutEffect(() => {
    leaveRef.current = busy ? 'busy' : pending ? 'dirty' : ''
    return () => { leaveRef.current = '' }
  }, [busy, pending, leaveRef])
  function edit(patch) {
    setFeedback(null)
    setDrafts(prev => {
      const next = { ...prev }
      const value = { ...(prev[section] || saved[section]), ...patch }
      if (Object.keys(value).some(k => value[k] !== saved[section][k])) next[section] = value
      else delete next[section]
      return next
    })
  }
  function discard() {
    setDrafts(prev => { const next = { ...prev }; delete next[section]; return next })
    setFeedback(null)
  }
  async function run(name, action) {
    if (busy) return
    setBusy(name); setFeedback(null)
    try {
      const message = await action()
      if (message) setFeedback({ message })
    } catch (e) { setFeedback({ error: true, message: errorMessage(e) }) }
    finally { setBusy('') }
  }
  function ask(title, message, label, action, danger = false) {
    setConfirm({ title, message, label, action, danger })
  }
  const button = (label, onClick, tone = '', op = '', disabled = false, icon) =>
    h(Button, { onClick, tone, busy: !!op && busy === op, disabled: !!busy || disabled },
      icon && h(Icon, { name: icon }), label)
  const group = (title, hint, action, ...children) => h(SettingsGroup, { title, hint, action }, ...children)
  const grid = (...children) => D({ className: 'mw-grid2' }, ...children)
  const line = (...children) => D({ className: 'mw-pref-line' }, ...children)
  const field = (key, label, placeholder = '', attrs = {}) =>
    h(Field, { label }, h(attrs.rows ? 'textarea' : 'input', {
      className: attrs.rows ? 'mw-textarea' : 'mw-input', 'aria-label': label, value: draft[key] ?? '', placeholder,
      onChange: e => edit({ [key]: e.target.value }), ...attrs,
    }))
  const select = (key, label, options, change, disabled) =>
    h(Field, { label }, h('select', { className: 'mw-select', value: draft[key], disabled, 'aria-label': label,
      onChange: e => change ? change(e.target.value) : edit({ [key]: e.target.value }) },
      options.map(([value, text]) => h('option', { key: value, value }, text))))
  const cancel = () => dirty && button('撤销修改', discard, 'ghost')
  const status = feedback && D({ role: feedback.error ? 'alert' : 'status', className: 'mw-pref-feedback' },
    h(Icon, { name: feedback.error ? 'warning' : 'check' }), Span(null, feedback.message))
  function saveDefaults() {
    return run('save', async () => {
      if (section === 'ai' && Object.keys(defaults?.rewritePrompts || {}).some(k => !draft.rewritePrompts?.[k]?.trim()))
        throw new Error('会议决议编辑提示词不能为空，请填写内容或恢复默认。')
      const { apiKey, ...preferences } = draft
      const custom = section === 'ai' && draft.customEnabled
      if (custom && !draft.customModel.trim()) throw new Error('请填写模型 ID。')
      const patch = section === 'publication' ? { defaultPublication: draft } : section === 'data' ?
        { exportDir: draft.exportDir.trim() } :
        { ai: preferences }
      await updateWorkspace(ws => ({ ...ws, settings: { ...ws.settings, ...patch } }), custom ? apiKey : undefined)
      discard()
      return '已保存修改'
    })
  }
  function connection() {
    const last = coremail.lastTest
    const configured = coremail.hasSecret
    const caldav = draft.provider === 'caldav'
    const token = manual && draft.authType === 'bearer'
    const changed = ['account','provider','authType','serverUrl','calendarUrl'].some(k => draft[k] !== saved.coremail[k])
    const needsSecret = !manual || !configured || changed
    const switchMode = value => {
      if (manual === value) return
      const change = () => { discard(); setManual(value) }
      if (dirty) ask('切换连接方式？', '当前未保存的连接信息会被清空。', '切换', change)
      else change()
    }
    async function test() {
      try {
        const { test } = await mwApi('coremail.test')
        return test.message
      } finally { await refreshData() }
    }
    const disconnect = () => ask('断开 Coremail 连接？', '将删除已保存的密码或令牌，保留账号、服务地址和已导入的会议。', '断开连接',
      () => run('disconnect', async () => {
        await mwApi('coremail.save', { disconnect: true })
        discard(); await refreshData()
        return '已断开连接并清除凭据'
      }), true)
    function connect(verify) {
      return run(!manual ? 'discover' : verify ? 'verify' : 'save', async () => {
        const account = draft.account.trim()
        if (!manual) {
          await mwApi('coremail.discover', { account, secret: draft.secret })
          discard(); await refreshData()
          return '已验证并保存默认日历'
        }
        if (!draft.serverUrl.trim()) throw new Error('请填写服务地址。')
        const days = Number(draft.defaultRangeDays)
        if (!Number.isInteger(days) || days < 1 || days > 365) throw new Error('查询范围应为 1 到 365 之间的整数。')
        if (configured && changed && !draft.secret) throw new Error('连接信息已变更，请重新输入密码或令牌。')
        await mwApi('coremail.save', { ...draft, account, calendarUrl: caldav ? draft.calendarUrl : '' })
        discard()
        if (verify) return test()
        await refreshData()
        return '配置已保存，尚未测试连接'
      })
    }
    const canConnect = manual ? !!draft.serverUrl.trim() && (!needsSecret || !!draft.secret) : !!draft.account.trim() && !!draft.secret
    const account = field('account', '邮箱账号', 'name@example.com', { autoComplete: 'username', type: manual ? 'text' : 'email' })
    const secret = field('secret', token ? '授权令牌' : manual ? '密码或专用密码' : '客户端专用密码',
      !needsSecret ? '已安全保存，留空保持不变' : token ? '输入 Bearer 令牌' : '输入邮箱客户端专用密码',
      { type: 'password', autoComplete: 'off', onKeyDown: e => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing && canConnect && dirty) void connect(true)
      } })
    return h(React.Fragment, null,
      coremail.reconnect && h(Notice, { tone: 'warn' }, '旧凭据无法确认连接地址，请重新输入专用密码或令牌并连接。'),
      configured && group(coremail.account || '已保存的连接',
        [coremail.provider === 'ics-url' ? 'ICS 订阅' : 'CalDAV', coremail.serverUrl?.split('/')[2],
          last?.at && '上次测试 ' + fmtDateTime(last.at)].filter(Boolean).join(' · '),
        h(Badge, { tone: last?.ok ? 'green' : last ? 'red' : 'gray' }, last?.ok ? '测试通过' : last ? '测试失败' : '尚未测试'),
        last && !last.ok && !feedback && h(Notice, { tone: 'error' }, last.message),
        line(button('测试已保存连接', () => run('test', test), '', 'test', dirty, 'refresh'),
          button('断开连接', disconnect, 'ghost', 'disconnect', dirty))),
      group(configured ? '更改连接' : '连接日历', '连接后可在「日历导入」中预览并选择会议。',
        D({ className: 'mw-import-switch' }, ...[false, true].map(value =>
          Btn({ type: 'button', 'aria-pressed': manual === value, onClick: () => switchMode(value) }, value ? '手动配置' : '自动发现'))),
        manual && grid(select('provider', '接入方式', [['caldav','CalDAV'],['ics-url','ICS 订阅（只读）']]),
          select('authType', '授权方式', [['basic','Basic · 账号和密码'],['bearer','Bearer · 授权令牌']])),
        manual && field('serverUrl', caldav ? '服务地址' : 'ICS 订阅地址', caldav ? 'https://mail.example.com/dav/' : 'https://example.com/calendar.ics'),
        manual && caldav && field('calendarUrl', '日历集合地址（可选）', '与服务地址不同时填写，读取时优先使用'),
        grid(account, secret),
        manual && configured && changed && !draft.secret && h('p', null, '更改账号、地址或授权方式后，请重新输入密码或令牌。'),
        manual && field('defaultRangeDays', '默认查询天数', '1 – 365', { type: 'number', min: 1, max: 365 }),
        h('p', null, !manual ? '验证默认日历可读取后才会保存连接。' : '保存并测试会先写入配置，测试失败时仍保留新配置。',
          '密码和令牌仅存入 DSH 凭据存储。'),
        coremail.credentialWritable === false && needsSecret && h(Notice, { tone: 'warn' }, '当前环境无法写入凭据，仍可导入本地 ICS 文件。'),
        line(cancel(), manual && button('保存配置', () => connect(false), '', 'save', !dirty || (configured && changed && !draft.secret)),
          button(!manual ? '自动发现并连接' : '保存并测试', () => connect(true), 'primary', manual ? 'verify' : 'discover', !dirty || !canConnect))))
  }
  function publication() {
    return h(React.Fragment, null,
      group('收件范围', '仅用于新生成的纪要，单场会议可另行修改。', null,
        grid(field('to', '主送', '与会人员'), field('cc', '抄送', '可留空'))),
      group('发布与签发', null, null,
        grid(field('department', '发布部门'), field('classification', '密级'),
          field('recorder', '记录人', '可留空'), field('signer', '审核 / 签发人', '可留空'))))
  }
  function writing() {
    const list = models?.models || []
    const current = list.find(m => m.provider === draft.provider && m.model === draft.model)
    const key = m => m.provider && m.model ? m.provider + '||' + m.model : ''
    const efforts = current?.reasoningEfforts || []
    const modelSelect = h(Field, { label: '纪要整理模型' },
      h('select', { className: 'mw-select', value: draft.customEnabled ? 'custom' : key(draft), onChange: e => {
        if (e.target.value === 'custom') return edit({ customEnabled: true })
        const m = list.find(item => key(item) === e.target.value)
        edit({ customEnabled: false, apiKey: '', provider: m?.provider || '', model: m?.model || '', reasoningEffort: m?.defaultReasoningEffort || '' })
      } }, h('option', { value: '' }, '沿用 DSH 默认模型'),
      h('option', { value: 'custom' }, '自定义 · OpenAI / 兼容接口'),
      !current && key(draft) && h('option', { value: key(draft) }, draft.model + '（当前设置）'),
      list.map(m => h('option', { key: key(m), value: key(m) }, (m.providerName || m.provider) + ' / ' + (m.name || m.model)))))
    const modes = { polish: '润色', concise: '精简', formal: '正式公文表述', custom: '自定义要求' }
    const rules = draft.rewritePrompts || defaults?.rewritePrompts || {}
    function editRule(name, value) {
      const next = { ...rules, [name]: value }
      const unchanged = Object.keys(next).every(k => next[k] === saved.ai.rewritePrompts?.[k])
      edit({ rewritePrompts: unchanged ? saved.ai.rewritePrompts : next })
    }
    function ruleEditor(name, label, rows) {
      const original = defaults?.rewritePrompts?.[name]
      const restore = () => ask('恢复「' + label + '」默认提示词？', '只替换这一项，保存修改后生效。', '恢复默认', () => editRule(name, original))
      return D({ key: name, className: 'mw-rewrite-rule' },
        line(h('strong', { className: 'mw-grow' }, label),
          button('恢复默认', restore, 'ghost', '', !original || rules[name] === original)),
        h('textarea', { className: 'mw-textarea', rows, 'aria-label': label + '提示词',
          value: rules[name] ?? '', onChange: e => editRule(name, e.target.value) }))
    }
    const reset = () => ask('恢复默认提示词？', '这会替换当前编辑的提示词，保存修改后生效。', '恢复默认', () => edit({ prompt: defaults.aiPrompt }))
    return h(React.Fragment, null,
      group('模型', '用于纪要、行动事项和文字修改。', null,
        grid(modelSelect, !draft.customEnabled && select('reasoningEffort', '推理强度', [['','模型默认'],
          ...Array.from(new Set([...efforts, draft.reasoningEffort].filter(Boolean)), e => [e,e])], null, !efforts.length && !draft.reasoningEffort)),
        draft.customEnabled && h(React.Fragment, null,
          field('customUrl', 'Base URL', 'https://api.openai.com/v1', { type: 'url', autoComplete: 'off' }),
          grid(field('customModel', '模型 ID', '例如 gpt-4.1'),
            field('customLimit', '纪要输出上限（Tokens）', '留空使用服务默认值', { type: 'number', min: 1, step: 1 })),
          field('apiKey', 'API Key', '首次使用或更换地址时必填，其余情况留空保留', { type: 'password', autoComplete: 'new-password' }),
          h('p', null, '仅支持 HTTPS Chat Completions，自动追加 /chat/completions。密钥保存在 DSH 凭据库，保存新密钥会替换旧密钥。'),
          h(Notice, { tone: 'warn' }, '使用 AI 时，会议资料会直接发送到上方地址。请确认服务可信且获准处理这些资料。')),
        ai.customEnabled && !dirty && button('测试已保存模型', () => run('probe', async () => {
          await mwApi('ai.testCustom')
          return '模型连接成功'
        }), '', 'probe'),
        ai.customModel && !dirty && button('删除已保存的 API Key', () => ask('删除自定义模型密钥？', '删除后需重新填写才能使用自定义模型。', '删除', () => run('clearKey', async () => {
          await mwApi('ai.clearKey')
          return '密钥已删除'
        }), true), 'ghost', 'clearKey'),
        !draft.customEnabled && !!models?.failures?.length && h(Notice, { tone: 'warn' }, models.failures.map(f => (f.name || f.id) + ' · ' + f.message).join('\n'))),
      h('details', { className: 'mw-pref-advanced' }, h('summary', null, '生成会议纪要提示词'),
        group('纪要整理规则', '提示词将与会议标题、会议日期和过滤后的原始记录一起发送。系统自动指定输出格式。',
          button('恢复默认提示词', reset, '', '', !defaults?.aiPrompt || draft.prompt === defaults.aiPrompt),
          h('textarea', { className: 'mw-textarea', 'aria-label': '生成会议纪要提示词', rows: 12, value: draft.prompt, onChange: e => edit({ prompt: e.target.value }) }))),
      h('details', { className: 'mw-pref-advanced' }, h('summary', null, '会议决议编辑提示词'),
        group('全文与选区润色', '全文和选区共用以下规则。每次只使用通用规则和当前模式的提示词。工作台自动附加返回格式。', null,
          ruleEditor('common', '通用规则', 5),
          D({ className: 'mw-row mw-row-wrap mw-gap4' },
            ...Object.entries(modes).map(([id, label]) => Btn({ key: id, type: 'button',
              className: 'mw-btn ' + (rewriteMode === id ? 'mw-btn-primary' : ''),
              'aria-pressed': rewriteMode === id, onClick: () => setRewriteMode(id) }, label))),
          ruleEditor(rewriteMode, modes[rewriteMode], 3),
          rewriteMode === 'custom' && h('p', null, '编辑时输入的本次要求会追加在这条提示词之后，不会改写这里的设置。'))))
  }
  function word() {
    const active = templates.find(t => t.active)
    function mutate(op, method, params, message) {
      return run(op, async () => { await mwApi(method, params); await refreshData(); return message })
    }
    const activate = t => mutate('use-' + t.id, 'template.activate', { id: t.id }, '已切换至「' + t.name + '」')
    const remove = t => ask('删除「' + t.name + '」？',
      (t.active ? '将恢复内置默认模板。' : '') + '已导出的 Word 文件不受影响。',
      '删除模板', () => mutate('delete-' + t.id, 'template.delete', { id: t.id }, '已删除模板'), true)
    const test = () => run('test', async () => {
      const result = await mwApi('template.test', { id: active.id })
      return h('details', null, h('summary', null, '测试通过 · 已用示例数据生成 Word 文档，查看 ' + result.fields.length + ' 个字段'),
        result.report?.legacy ? h('p', null, '当前为旧版模板，建议将三个决议占位段替换为单独一段 {{会议决议正文}}。') : null, h('p', null, result.fields.join('、')))
    })
    function uploadFile(file) {
      if (!file) return
      run('upload', async () => {
        const base64 = await readFileAsBase64(file)
        await mwApi('template.upload', { name: file.name.replace(/\.[^.]+$/, ''), base64 })
        await refreshData()
        return '模板已通过字段检查并启用'
      })
    }
    return h(React.Fragment, null,
      group('当前模板', '导出时沿用模板的页面设置、页眉页脚和表格样式。', null,
        D({ className: 'mw-pref-line mw-pref-surface' }, h(Icon, { name: 'copy', size: 18 }),
          D({ className: 'mw-grow' }, h('strong', null, active?.name || '未找到模板'),
            h('p', null, active?.source === 'builtin' ? '内置默认模板' : active?.fileName)),
          button('测试兼容性', test, '', 'test', !active))),
      group('模板库', '支持 .docx 和 .dotx，上传后检查必需字段，通过后自动启用。',
        button('上传模板', () => upload.current.click(), 'primary', 'upload', false, 'upload'),
        Inp({ type: 'file', hidden: true, ref: upload, accept: '.dotx,.docx', onChange: e => {
          uploadFile(e.target.files?.[0]); e.target.value = ''
        } }),
        templates.map(t => D({ className: 'mw-pref-line mw-pref-template', key: t.id },
          D({ className: 'mw-grow' }, h('strong', null, t.name),
            h('p', null, t.source === 'builtin' ? '内置模板' : [fmtDateTime(t.uploadedAt), (t.size / 1024).toFixed(1) + ' KB', t.fileName].join(' · '))),
          t.active ? h(Badge, { tone: 'green' }, '使用中') :
            button(t.source === 'builtin' ? '恢复默认模板' : '使用', () => activate(t), '', 'use-' + t.id),
          t.source !== 'builtin' && button('删除', () => remove(t), 'ghost', 'delete-' + t.id)))))
  }
  function synchronization() {
    const locked = busy || sync.busy
    const switching = draft.switching
    const changingFolder = draft.changingFolder
    const binding = switching || changingFolder || !sync.account
    const operation = changingFolder ? 'folder' : switching ? 'switch' : 'configure'
    const currentFolder = sync.folder || 'MeetingWorkbench'
    const previous = { previousAccount: sync.account, previousFolder: currentFolder }
    const folderChanged = draft.folder.trim() && draft.folder.trim() !== currentFolder
    const modes = [
      ['local', '以本地为准 · 迁入空账号或新目录'],
      ['cloud', '以云端为准 · 恢复到本机'],
      ['merge', '合并两端数据 · 保留冲突副本'],
    ]
    const explanation = {
      local: '加密上传本机数据。目标目录已有同步记录时会停止，避免覆盖。第二台电脑接入同一目录时请选择合并或恢复。',
      cloud: '云端内容将替换本机会议、知识库及上传的模板。本机独有的记录只保留在备份中。云端为空时不会替换。',
      merge: '合并本机和云端数据。同一记录有不同内容时保留冲突副本。',
    }[draft.mode]
    const changeFolder = () => edit({ ...saved.sync, changingFolder: true })
    const changeAccount = () => edit({ ...saved.sync, switching: true, mode: sync.incomplete ? 'merge' : 'local', account: '', secret: '', phrase: '', confirm: '' })
    const password = { type: 'password', autoComplete: 'new-password', spellCheck: false }
    const act = op => run(op, async () => {
      if (['configure', 'switch', 'test'].includes(op) && window.isSecureContext === false)
        throw new Error('请使用本机 localhost 或 HTTPS 打开 DSH 后再提交凭据。')
      const target = { ...previous, folder: draft.folder.trim(), mode: draft.mode, confirmMode: draft.mode }
      const params = op === 'folder' ? target
        : ['configure', 'switch'].includes(op) ? { ...draft, ...target }
        : op === 'test' ? { account: draft.account, secret: draft.secret, folder: draft.folder }
        : op === 'unlink' ? previous : {}
      try {
        const result = await mwApi('sync.' + op, params)
        setSync(result)
        if (op === 'test') return '已通过坚果云登录验证。'
        if (op === 'disable') return '本机已暂停同步，云端数据保留。'
        if (op === 'unlink') {
          discard()
          return '已解除本机绑定。本机会议和原云端文件均保留。'
        }
        if (['configure', 'switch', 'folder'].includes(op)) discard()
        await refreshData()
        const prefix = op === 'folder' ? '已更换同步目录。' : op === 'switch' ? '已更换账户。' : ''
        return prefix + (result.last?.pending ? '本批已完成，剩余数据将分批续传。' : '同步完成。')
      } catch (e) {
        setSync(await mwApi('sync.status').catch(() => sync))
        throw e
      }
    })
    const last = sync.last
    const submit = () => {
      const title = changingFolder ? '确认更换云端目录' : switching ? '确认更换账户' : binding ? '确认启用同步' : '确认更新凭据'
      const message = binding
        ? '目标账号为 ' + draft.account.trim() + '，云端目录为 /' + draft.folder.trim() + '/。' + (changingFolder ? '原目录保留，其他设备需单独切换。' : '') + explanation + '操作前将自动备份本机数据。请妥善保存加密口令。'
        : '将更新应用密码并立即执行双向同步，删除操作也会同步。'
      ask(title, message, binding && draft.mode === 'cloud' ? '备份并替换本机数据' : '确认并同步',
        () => act(operation), binding && draft.mode === 'cloud')
    }
    return h(Fragment, null,
      group('坚果云 WebDAV', '同步会议、纪要、个人跟进、知识库和上传的 Word 模板。导出文件、附件原件、自动快照和其他服务凭据仅保留在本机。', null,
        D({ className: 'mw-pref-line mw-pref-surface' },
          D({ className: 'mw-grow', role: 'status' },
            h('strong', null, sync.busy ? '正在同步…' : sync.enabled ? '自动同步已开启' : sync.account ? '已暂停' : '尚未连接'),
            h('p', null, last ? '上次成功 ' + new Date(last.at).toLocaleString() + ' · 上传 ' + last.uploaded + ' 项 · 本机更新 ' + last.applied + ' 项' : '尚未完成首次同步')),
          sync.enabled && button('立即同步', () => act('run'), 'primary', 'run', locked, 'refresh'),
          sync.account && !sync.incomplete && button(sync.enabled ? '暂停' : '恢复同步', () => act(sync.enabled ? 'disable' : 'resume'), '', '', locked)),
        sync.account && line(Span({ className: 'mw-grow mw-mono' }, '云端目录 /' + currentFolder + '/'),
          !binding && !sync.incomplete && button('更换目录', changeFolder, '', '', locked)),
        sync.account && line(Span({ className: 'mw-grow mw-mono' }, sync.account),
          !binding && button('更换账户', changeAccount, '', '', locked),
          button('解除绑定', () => ask('解除本机绑定', '将删除本机保存的坚果云应用密码和派生密钥。不会删除本机会议或云端数据，其他设备不受影响。', '解除绑定', () => act('unlink'), true), 'ghost', 'unlink', locked)),
        sync.incomplete && h(Notice, { tone: 'warn' }, '上次迁移未完成，自动同步已停用。请核对备份并通过「更换账户」重新合并或恢复。'),
        sync.backup && line(Span({ className: 'mw-grow mw-mono' }, '迁移前备份 · ' + sync.backup),
          button('打开数据目录', () => run('open', async () => { await mwApi('data.openDir') }), '', 'open', locked, 'folder')),
        sync.error && h(Notice, { tone: 'warn' }, sync.error),
        !!last?.pending && h(Notice, null, '还有 ' + last.pending + ' 项待同步。每 5 分钟自动续传，也可点击「立即同步」。'),
        !!last?.conflicts && h(Notice, { tone: 'warn' }, '发现 ' + last.conflicts + ' 项冲突。并发编辑已保留为「【同步冲突】」副本，删除与编辑冲突时保留编辑。'),
        h('p', { className: 'mw-muted' }, '启动时、停止修改 30 秒后和每 5 分钟自动同步。删除也会同步，首次连接前请备份两台设备的数据。')),
      (!sync.incomplete || switching) && group(changingFolder ? '更换云端目录' : switching ? '更换坚果云账户' : binding ? '连接与端到端加密' : '更新连接凭据',
        changingFolder ? '沿用当前账户和加密口令。切换后会启用同步，原目录不会被改名或删除。' : '在坚果云网页版「账户信息 → 安全选项 → 第三方应用管理」生成专用密码。两台电脑使用同一邮箱和加密口令。', null,
        switching && h('p', { className: 'mw-muted' }, '只需新账号的凭据，无需登录旧账号。换号不会删除原云端数据。'),
        binding && field('folder', '云端目录名称', '例如：会议工作台', { autoComplete: 'off', spellCheck: false }),
        binding && h('p', { className: 'mw-muted' }, '只填坚果云根目录下的文件夹名称，无需斜杠。两台电脑请填写相同名称。'),
        binding && select('mode', '首次同步方式', modes),
        binding && h(Notice, { tone: draft.mode === 'cloud' ? 'warn' : 'info' }, explanation),
        !changingFolder && grid(field('account', switching ? '新账号邮箱' : '坚果云邮箱', '输入账号邮箱', { type: 'email', readOnly: !binding }),
          field('secret', '应用专用密码', '由坚果云生成', password)),
        !changingFolder && grid(field('phrase', '加密口令', '至少 16 个字符', password),
          field('confirm', '确认加密口令', '再次输入相同口令', password)),
        !changingFolder && h(Notice, null, '请用密码管理器生成并保存独立口令。遗失后无法在新设备上解密。应用密码和派生密钥保存在本机 DSH 凭据库，本机会议文件仍为明文。'),
        changingFolder ? line(button('取消', discard, 'ghost'),
          button('切换并同步', submit, 'primary', operation, locked || !folderChanged))
        : line(switching ? button('取消换号', discard, 'ghost') : cancel(), button('测试连接', () => act('test'), '', 'test', locked || !draft.folder.trim() || !draft.account || !draft.secret),
          button(switching ? '换号并同步' : binding ? '启用并同步' : '更新并同步', submit,
            'primary', operation, locked || !draft.folder.trim() || !draft.account || !draft.secret || !draft.phrase || !draft.confirm))))
  }
  function storage() {
    const choose = () => run('choose', async () => {
      const picked = await runtimeCtx.uiWorkspace.pickDirectory()
      if (picked) edit({ exportDir: picked })
    })
    const open = () => run('open', async () => { await mwApi('data.openDir', {}) })
    return h(React.Fragment, null,
      group('自动快照', h(React.Fragment, null,
        '记录或纪要有改动时，每 5 分钟在本机保存一次快照，最长保留 30 天。采用 AI 修改前也会备份。',
        h('br'), '在「会议记录」或「会议纪要输出」中打开「历史版本 → 自动快照」，即可预览、复制或恢复。')),
      group('Word 导出', '每次导出前仍可修改位置。同名文件会自动添加序号。', null,
        field('exportDir', '默认导出文件夹', '留空使用默认导出目录'),
        runtimeCtx.uiWorkspace?.pickDirectory && line(button('选择文件夹', choose, '', 'choose', false, 'folder'))),
      group('本地数据', '会议按文件保存在本机，并保留备份。普通日志不记录会议正文或邮箱凭据。', null,
        D({ className: 'mw-pref-line mw-pref-surface' }, D({ className: 'mw-grow mw-mono' }, dataDir),
          button('打开数据目录', open, '', 'open', false, 'folder')),
        !!loadWarnings?.length && h(Notice, { tone: 'warn' }, loadWarnings.join('\n'))))
  }
  const render = { sync: synchronization, coremail: connection, publication, ai: writing, template: word, data: storage }
  const showSave = section !== 'sync' && section !== 'template' && section !== 'coremail'
  return D({ className: 'mw-settings mw-scroll', ref: scroll },
    D({ className: 'mw-pref-layout' },
      h('nav', { className: 'mw-pref-nav', 'aria-label': '设置分组' },
        h('h1', { className: 'mw-page-title' }, '设置'),
        SETTINGS_SECTIONS.map(([id, label, icon, short]) =>
          Btn({ type: 'button', key: id, disabled: !!busy, 'aria-label': label, 'aria-current': section === id ? 'page' : undefined,
            onClick: e => {
              if (section === id) return
              setSection(id); setFeedback(null); scroll.current.scrollTop = 0
              e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
            } }, h(Icon, { name: icon, size: 16 }), Span({ className: 'mw-pref-label' }, label), Span({ className: 'mw-pref-short' }, short),
          drafts[id] && Span({ className: 'mw-pref-dot', title: '有未保存的修改', 'aria-label': '有未保存的修改' })))),
      h('main', { className: 'mw-pref-body', key: section },
        h('h2', null, SETTINGS_SECTIONS.find(([id]) => id === section)[1]),
        h('fieldset', { disabled: !!busy }, render[section]()),
        (showSave || status) && D({ className: 'mw-pref-footer mw-pref-line' },
          D({ className: 'mw-grow' }, status || (dirty && Span({ className: 'mw-muted' }, '有未保存的修改'))),
          showSave && cancel(), showSave && button('保存修改', saveDefaults, 'primary', 'save', !dirty)))),
    confirm && h(Modal, { width: 420, title: confirm.title, onClose: () => setConfirm(null),
      footer: line(button('取消', () => setConfirm(null)), button(confirm.label, () => {
        setConfirm(null); confirm.action()
      }, confirm.danger ? 'danger' : 'primary')) }, confirm.message))
}


/* ---- 75-meeting-detail.js ---- */
function SaveIndicator({ state, lastSavedAt, error }) {
  const label = state === 'saving' ? '正在保存…' : state === 'error' ? '保存失败' : (lastSavedAt ? `已保存 ${fmtDateTime(lastSavedAt).slice(11)}` : '已保存')
  return Span({ role: 'status', className: `mw-save-state ${state === 'error' ? 'error' : state === 'saving' ? 'saving' : ''}`, title: error || '' }, [
    h('span', { key: 'd', className: 'mw-save-dot' }),
    label,
  ])
}

function adjacentMeetings(meetings, current) {
  // Include unsaved changes to the current meeting's date, time or archive status.
  const rows = meetings.map(row => row.id === current.id ? current : row)
  const status = current.status === 'archived' ? 'archived' : 'active'
  const ordered = filterMeetingList(rows, status).sort(compareMeetingStart)
  const index = ordered.findIndex(row => row.id === current.id)
  if (index < 0) return {}
  return { ordered, previous: ordered[index - 1], next: ordered[index + 1] }
}

function MeetingSwitch({ previous, next, ordered = [], currentId, onOpen }) {
  const [pending, setPending] = useState(false)
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const list = useRef(null)
  useLayoutEffect(() => {
    if (!open) return
    const panel = list.current
    const anchor = trigger.current
    const pane = anchor.closest('.mw-detail')
    function position() {
      const bounds = pane.getBoundingClientRect()
      const rect = anchor.getBoundingClientRect()
      panel.style.maxWidth = Math.max(0, bounds.width - 16) + 'px'
      panel.style.left = Math.min(0, bounds.right - 8 - rect.left - panel.offsetWidth) + 'px'
    }
    position()
    const observer = new ResizeObserver(position)
    observer.observe(pane)
    const selected = panel.querySelector('[aria-current=true]')
    if (selected) {
      panel.scrollTop = selected.offsetTop - (panel.clientHeight - selected.offsetHeight) / 2
      selected.focus({ preventScroll: true })
    }
    function dismiss(e) {
      if (!panel.contains(e.target) && !anchor.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss, true)
    document.addEventListener('focusin', dismiss, true)
    return () => {
      observer.disconnect()
      document.removeEventListener('pointerdown', dismiss, true)
      document.removeEventListener('focusin', dismiss, true)
    }
  }, [open])
  async function choose(id) {
    setOpen(false)
    if (id === currentId) { trigger.current.focus(); return }
    setPending(true)
    try { await onOpen(id) }
    finally { setPending(false) }
  }
  function arrow(target, label, icon) {
    const title = target ? [label, target.date, fmtTimeLabel(target), target.title || '未命名会议'].filter(Boolean).join(' · ') : '没有' + label
    return h(IconButton, { icon, label, title, disabled: pending || !target, onClick: () => choose(target.id) })
  }
  return D({ className: 'mw-meeting-switch', role: 'group', 'aria-label': '切换会议' },
    arrow(previous, '上一场会议', 'chevronLeft'),
    D({ className: 'mw-switch-picker', onKeyDown: e => {
      if (!open || e.key !== 'Escape') return
      e.stopPropagation()
      setOpen(false)
      trigger.current.focus()
    } },
      Btn({ ref: trigger, type: 'button', className: 'mw-iconbtn', title: '会议列表', 'aria-label': '会议列表',
        'aria-expanded': open, disabled: pending || !ordered.length, onClick: () => setOpen(!open) },
        h(Icon, { name: 'list', size: 15 })),
      open && D({ ref: list, className: 'mw-switch-list' }, ordered.map(row =>
        Btn({ key: row.id, type: 'button', 'aria-current': row.id === currentId ? 'true' : undefined,
          onClick: () => choose(row.id) },
          Span(null, row.date || '未定日期'),
          Span({ title: row.title || '未命名会议' }, row.title || '未命名会议'))))),
    arrow(next, '下一场会议', 'chevronRight'))
}

function MeetingDetail({ recordJump, meeting, workspace, meetings, tab, onSetTab, updateMeeting, onOpenMeeting, fromCalendar, onBack, onSaveNow, onFlush, onCheckpoint, saveState, lastSavedAt, saveError, onReloadActive, recovery, onRestoreRecovery, onDiscardRecovery, onApplySaved, notify, onGo, updateWorkspace }) {
  const neighbors = useMemo(() => adjacentMeetings(meetings, meeting),
    [meetings, meeting.id, meeting.title, meeting.date, meeting.startTime, meeting.status, meeting.deletedAt])
  const meetingSwitch = h(MeetingSwitch, { key: 'switch', currentId: meeting.id, ...neighbors, onOpen: id => onOpenMeeting(id, tab) })
  const [showAnnotations, setShowAnnotations] = useState(false)
  const page = useRef(null)
  useReadingPosition(meeting.id + '.page.' + tab, page)
  useFieldPosition(meeting.id + '.field.' + tab, page)
  const tabs = [
    { id: 'info', label: '会议信息' }, { id: 'record', label: '会议记录' },
    { id: 'actions', label: '行动事项', badge: meeting.actionItems.length || undefined },
    { id: 'followups', label: '需跟进事项', badge: meeting.followUps.filter(f => !f.completed).length || undefined },
    { id: 'minutes', label: '会议纪要', badge: meeting.minutes.data ? Span({ title: '已有纪要', 'aria-label': '已有纪要', className: 'mw-save-dot' }) : undefined },
  ]
  function setTitle(value) { updateMeeting(m => ({ ...m, title: value })) }
  function setStatus(value) {
    updateMeeting(m => ({ ...m, status: value, ...(value === 'archived' ? { archivedAt: m.archivedAt || nowIso(), archivedFrom: m.status === 'archived' ? m.archivedFrom : m.status } : {}) }))
  }
  return D({ className: 'mw-root mw-detail', onKeyDown: e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 's' || e.target.closest('[role=dialog]')) return
    e.preventDefault()
    if (!e.repeat) onSaveNow()
  } }, [
    D({ key: 'head', className: 'mw-record-head' },
      D({ className: 'mw-record-title-row' }, [
        h(IconButton, { key: 'back', icon: 'back', title: fromCalendar ? '返回会议日历' : '返回会议管理', onClick: onBack }),
        meetingSwitch,
        h('input', { key: 'title', className: 'mw-record-title', value: meeting.title || '', placeholder: '未命名会议', 'aria-label': '会议名称', onChange: e => setTitle(e.target.value) }),
        h('select', { key: 'status', className: 'mw-select', style: { width: 112, minHeight: 28 }, value: meeting.status, onChange: e => setStatus(e.target.value), title: '会议状态' }, STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label))),
        Btn({ key: 'save', type: 'button', className: 'mw-toolbtn', onClick: onSaveNow,
          title: '立即保存 (Ctrl / ⌘ + S)', 'aria-label': '立即保存', disabled: saveState === 'saving' },
          h(SaveIndicator, { state: saveState, lastSavedAt, error: saveError })),
      ])),
    h(Tabs, { key: 'tabs', value: tab, onChange: next => { setShowAnnotations(false); onSetTab(next) }, items: tabs, className: 'mw-detail-tabs', style: { margin: 0 } }),
    saveState === 'error' ? h(Notice, { key: 'saveerr', tone: 'error', style: { margin: '8px 14px 0', flex: '0 0 auto' } }, [
      h('div', { key: 'm' }, saveError || '保存失败，内容仍在当前页面和本机草稿中。'),
      D({ key: 'b', className: 'mw-row', style: { marginTop: 5 } }, [
        h(Button, { key: 'retry', size: 'sm', tone: 'primary', onClick: onSaveNow }, '重试保存'),
        h(Button, { key: 'reload', size: 'sm', onClick: onReloadActive }, '载入最新版本'),
      ]),
    ]) : null,
    recovery ? h(Notice, { key: 'recovery', tone: 'warn', style: { margin: '8px 14px 0', flex: '0 0 auto' } }, [
      h('div', { key: 'm' }, `发现一份本机未同步草稿（保存于 ${fmtDateTime(recovery.savedAt)}），与当前已保存内容不同。`),
      D({ key: 'b', className: 'mw-row', style: { marginTop: 5 } }, [
        h(Button, { key: 'r', size: 'sm', tone: 'primary', onClick: onRestoreRecovery }, '恢复本机草稿'),
        h(Button, { key: 'd', size: 'sm', onClick: onDiscardRecovery }, '丢弃本机草稿'),
      ]),
    ]) : null,
    h('div', { key: 'body', style: { flex: '1 1 auto', minHeight: 0, display: 'flex', flexDirection: 'column' } }, [
      tab === 'record' ? h(RecordWorkspace, { recordJump, onCheckpoint, key: 'record', meetingSwitch, meeting, workspace, showAnnotations, updateMeeting, saveState, lastSavedAt, saveError, onSaveNow, onSwitchTab: onSetTab, notify, onFlush }) : null,
      tab === 'info' ? h('div', { key: 'info', ref: page, className: 'mw-page mw-scroll' }, [
        h(MeetingInfoForm, { key: 'form', meeting, updateMeeting, workspace, updateWorkspace, summaries: meetings, notify }),
      ]) : null,
      tab === 'actions' ? h('div', { key: 'actions', ref: page, className: 'mw-page mw-scroll mw-actions-page' }, [
        D({ key: 'h', className: 'mw-page-head' }, [D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '行动事项'), h('p', { key: 's', className: 'mw-page-sub' }, '按清单顺序写入正式纪要。个人待办请在「我的跟进」中管理。')])]),
        h(ActionItemsEditor, { key: 'ed', standalone: true, meeting, updateMeeting, workspace, onLocate: undefined, notify, onFlush }),
      ]) : null,
      tab === 'followups' ? h('div', { key: 'followups', ref: page, className: 'mw-page mw-scroll' }, [
        h(MeetingFollowUpsTab, { key: 'fl', meeting, workspace, updateMeeting, notify, onGoFollowups: () => onGo('followups') }),
      ]) : null,
      tab === 'minutes' ? h(MinutesTab, {
        key: 'minutes', meetingSwitch, meeting, workspace, updateMeeting, onFlush, onCheckpoint, onSaveNow,
        onApplySaved, notify, onSwitchTab: onSetTab,
        onReviewAnnotations: () => { setShowAnnotations(true); onSetTab('record') },
        onOpenExport: value => { onApplySaved?.(value.fullMeeting, value.meeting); },
      }) : null,
    ]),
  ])
}


/* ---- 80-app.js ---- */
function recoveryComparable(m) {
  if (!m) return ''
  return JSON.stringify({
    title: m.title, date: m.date, startTime: m.startTime, endTime: m.endTime,
    location: m.location, theme: m.theme, remarks: m.remarks, status: m.status === 'finalized' ? 'completed' : m.status,
    participantText: m.participantText || '', materials: m.materials,
    record: { html: m.record?.html || '', plainText: m.record?.plainText || '' },
    annotations: m.annotations || [], actionItems: m.actionItems || [], followUps: m.followUps || [],
    minutes: { data: m.minutes?.data || null },
  })
}

// Each open editor owns its key. A successful save must not erase another editor's draft.
function recoverySession(saved) {
  const key = `mw.draft.${saved.id}.${uid('editor')}`
  let restored = null
  function pending(section, meeting) {
    const known = new Set(saved[section].versions.map(v => v.id))
    return meeting[section].versions.filter(v => !known.has(v.id))
  }
  function write(meeting) {
    try {
      const copy = { ...meeting, exports: [] }
      for (const section of ['record', 'minutes']) {
        copy[section] = { ...meeting[section], versions: pending(section, meeting) }
      }
      localStorage.setItem(key, JSON.stringify({ savedAt: nowIso(), meeting: copy }))
      return true
    } catch { return false }
  }
  function find() {
    const prefix = `mw.draft.${saved.id}`
    let latest = null
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const name = localStorage.key(i)
        if (name === key || (name !== prefix && !name?.startsWith(prefix + '.'))) continue
        const raw = localStorage.getItem(name)
        try {
          const { meeting, savedAt } = JSON.parse(raw)
          if (meeting?.id !== saved.id || !meeting.record || !meeting.minutes) continue
          if (recoveryComparable(meeting) === recoveryComparable(saved) &&
              !pending('record', meeting).length && !pending('minutes', meeting).length) continue
          if (!latest || savedAt > latest.savedAt) latest = { name, raw, meeting, savedAt }
        } catch {}
      }
    } catch {}
    return latest
  }
  function discard(draft) {
    try {
      if (localStorage.getItem(draft.name) === draft.raw) localStorage.removeItem(draft.name)
    } catch {}
  }
  function commit(meeting, clean) {
    saved = meeting
    if (!clean) return
    try { localStorage.removeItem(key) } catch {}
    if (restored) discard(restored)
    restored = null
  }
  return { key, write, find, discard, commit, pending, restoring(draft) { restored = draft } }
}

function readSavedNavigation() {
  try { return JSON.parse(localStorage.getItem('mw.nav') || 'null') || null } catch { return null }
}

function saveNavigation(view) {
  try {
    if (view.page === 'meeting') writeViewSetting(view.id + '.tab', view.tab)
    const safe = { ...view }
    delete safe.initialIcs
    delete safe.nonce
    localStorage.setItem('mw.nav', JSON.stringify(safe))
  } catch {}
}

const MW_PAGE_IDS = ['home', 'meetings', 'workspace', 'knowledge', 'calendar', 'import', 'followups', 'settings']

function WorkspaceStart({ meetings, onOpen, onNew, onBrowse }) {
  const active = useNearestMeetings(meetings, 'active')
  return D({ className: 'mw-page mw-scroll' },
    D({ className: 'mw-page-head' },
      D({ className: 'mw-grow' }, h('h1', { className: 'mw-page-title' }, '工作区'),
        P({ className: 'mw-page-sub' }, '打开或新建一场会议，记录讨论、跟进行动事项并整理纪要。')),
      D({ className: 'mw-row mw-row-wrap' },
        h(Button, { onClick: onBrowse }, '浏览全部会议'),
        h(Button, { tone: 'primary', onClick: onNew }, h(Icon, { name: 'plus' }), '新建会议'))),
    D({ className: 'mw-panel mw-home-panel' },
      D({ className: 'mw-home-head' }, h('h3', null, '未归档会议')),
      active.length ? active.map(meeting => h(MeetingInlineRow, { key: meeting.id, meeting, onOpen }))
        : P({ className: 'mw-muted' }, '暂无未归档会议。')))
}

function MeetingWorkbenchApp() {
  const [loadingBoot, setLoadingBoot] = useState(true)
  const [sync, setSync] = useState({})
  const manualSync = useRef(false)
  const lastAppliedSync = useRef(0)
  const [sending, setSending] = useState(false)
  const syncing = sending || sync.busy
  const [bootError, setBootError] = useState('')
  const [workspace, setWorkspace] = useState(null)
  const [meetings, setMeetings] = useState([])
  const [followUps, setFollowUps] = useState([])
  const [templates, setTemplates] = useState([])
  const [models, setModels] = useState({ models: [], default: null, failures: [] })
  const [coremail, setCoremail] = useState(null)
  const [defaults, setDefaults] = useState(null)
  const [dataDir, setDataDir] = useState('')
  const [loadWarnings, setLoadWarnings] = useState([])
  const [today, setToday] = useState(localDateStr())
  const [calendarDay, setCalendarDay] = useState(() => localDateStr())
  const [view, setView] = useState({ page: 'home' })
  const [active, setActive] = useState(null)
  const [meetingLoading, setMeetingLoading] = useState(false)
  const contentRef = useRef(null)
  // Keep search terms in memory only, outside persisted navigation.
  const listSearch = useRef({})
  const recordJump = useRef(null)
  useLayoutEffect(() => {
    if (contentRef.current) contentRef.current.inert = meetingLoading
  }, [meetingLoading])
  const [saveState, setSaveState] = useState('saved')
  const [lastSavedAt, setLastSavedAt] = useState(null)
  const [saveError, setSaveError] = useState('')
  const [recovery, setRecovery] = useState(null)
  const [toast, setToast] = useState(null)
  const [createSeed, setCreateSeed] = useState(null)

  const viewRef = useRef(view)
  const settingsLeave = useRef('')
  function canLeaveSettings() {
    if (settingsLeave.current === 'busy') { notify('请等待当前设置操作完成。'); return false }
    return !settingsLeave.current || window.confirm('设置中有未保存的修改。放弃修改并离开？')
  }
  const workspaceRef = useRef(workspace)
  const activeRef = useRef(active)
  const dirtyRef = useRef(false)
  const editSeqRef = useRef(0)
  const saveTimerRef = useRef(null)
  const saveInFlightRef = useRef(null)
  const saveNowRef = useRef(null)
  const saveBlockedRef = useRef(false)
  const drafts = useRef(null)
  const openSeq = useRef(0)
  const toastIdRef = useRef(0)
  const initializedViewRef = useRef(false)
  const followupQueueRef = useRef(null)
  viewRef.current = view
  workspaceRef.current = workspace

  const notify = useCallback((message, tone = 'info', duration = 4800) => {
    toastIdRef.current += 1
    setToast({ id: toastIdRef.current, message, tone, duration })
  }, [])
  const clearToast = useCallback(() => setToast(null), [])

  function applyBootstrapData(data) {
    workspaceRef.current = data.workspace
    setWorkspace(data.workspace)
    setMeetings(data.meetings || [])
    setFollowUps(data.followUps || [])
    setTemplates(data.templates || [])
    setModels(data.models || { models: [], default: null, failures: [] })
    setCoremail(data.coremail || null)
    setDefaults(data.defaults || null)
    setDataDir(data.dataDir || '')
    setLoadWarnings(data.loadWarnings || [])
    setToday(data.today || localDateStr())
  }

  function upsertSummary(summary) {
    if (!summary || !summary.id) return
    setMeetings(prev => {
      const idx = prev.findIndex(x => x.id === summary.id)
      if (idx < 0) return [...prev, summary]
      const next = [...prev]
      next[idx] = summary
      return next
    })
  }

  const saveNow = useCallback(async function saveActiveNow() {
    clearTimeout(saveTimerRef.current)
    if (!activeRef.current) return { ok: true, revision: 0 }
    while (saveInFlightRef.current) {
      try { await saveInFlightRef.current } catch {}
    }
    if (!activeRef.current) return { ok: true, revision: 0 }
    if (!dirtyRef.current) return { ok: true, revision: activeRef.current.revision }
    if (saveBlockedRef.current) return { ok: false, revision: activeRef.current.revision, error: new Error(saveError || '保存已暂停，请处理冲突后重试。') }
    const snapshot = activeRef.current
    const seq = editSeqRef.current
    setSaveState('saving'); setSaveError('')
    const session = drafts.current
    session.write(snapshot)
    const promise = (async () => {
      try {
        const res = await mwApi('meeting.save', { meeting: snapshot, expectedRevision: snapshot.revision, editor: session.key })
        upsertSummary(res.summary)
        if (Array.isArray(res.followUps)) setFollowUps(res.followUps)
        if (drafts.current === session && activeRef.current?.id === snapshot.id) {
          const savedIrrelevantIds = new Set(res.meeting.annotations.filter(a => a.type === 'irrelevant').map(a => a.id))
          if (snapshot.annotations.some(a => a.type === 'irrelevant' && !savedIrrelevantIds.has(a.id))) {
            // A running older host may save the record while dropping annotations it cannot read.
            activeRef.current = { ...activeRef.current, revision: res.meeting.revision }
            setActive(activeRef.current)
            const error = new Error('后台未能保存「不相关」标注。请检查 DSH 版本。')
            error.code = 'annotation_not_saved'
            throw error
          }
          if (editSeqRef.current === seq) {
            activeRef.current = res.meeting
            setActive(res.meeting)
            dirtyRef.current = false
            setSaveState('saved')
            setLastSavedAt(res.meeting.updatedAt)
            session.commit(res.meeting, true)
          } else {
            // New typing happened while the request was in flight. Keep the new
            // content and only lift the server-assigned revision.
            const current = { ...activeRef.current, revision: res.meeting.revision }
            activeRef.current = current
            setActive(current)
            session.commit(res.meeting, false)
            session.write(current)
            dirtyRef.current = true
            setSaveState('saving')
            setTimeout(() => { void saveNowRef.current?.() }, 80)
          }
        }
        return { ok: true, revision: activeRef.current?.revision ?? res.meeting.revision }
      } catch (error) {
        if (drafts.current === session && activeRef.current?.id === snapshot.id) {
          setSaveState('error')
          const message = error?.code === 'conflict'
            ? '会议已在其他窗口更新，当前编辑没有覆盖较新内容。请“载入最新版本”后合并你的修改。'
            : error?.code === 'annotation_not_saved' ? error.message
              : `保存失败：${errorMessage(error)}。请检查本地服务或 DSH 连接后重试。`
          setSaveError(message + (session.write(activeRef.current) ? ' 已保留本机草稿。' : ' 本机草稿也写入失败，请勿关闭页面，请先复制内容。'))
          if (['conflict', 'annotation_not_saved'].includes(error?.code)) saveBlockedRef.current = true
        }
        return { ok: false, revision: activeRef.current?.revision || 0, error }
      } finally {
        saveInFlightRef.current = null
      }
    })()
    saveInFlightRef.current = promise
    return await promise
  }, [saveError])

  useEffect(() => { saveNowRef.current = saveNow }, [saveNow])

  const scheduleAutoSave = useCallback(() => {
    clearTimeout(saveTimerRef.current)
    if (!drafts.current.write(activeRef.current)) {
      setSaveState('error')
      setSaveError('本机草稿写入失败，仍会尝试保存到 DSH。保存成功前请勿关闭页面。')
    }
    saveTimerRef.current = setTimeout(() => { void saveNowRef.current?.() }, 850)
  }, [])

  const mutateActive = useCallback((recipe, options = {}) => {
    const current = activeRef.current
    if (!current) return
    const next = typeof recipe === 'function' ? recipe(current) : recipe
    if (!next || next === current) return
    activeRef.current = next
    setActive(next)
    if (options.save === false) return
    editSeqRef.current += 1
    dirtyRef.current = true
    if (!saveBlockedRef.current) setSaveState('saving')
    scheduleAutoSave()
  }, [scheduleAutoSave])

  const flushActive = useCallback(async () => {
    clearTimeout(saveTimerRef.current)
    while (saveInFlightRef.current) {
      try { await saveInFlightRef.current } catch {}
    }
    if (!activeRef.current) return 0
    if (dirtyRef.current) {
      if (saveBlockedRef.current) throw new Error(saveError || '存在未解决的保存冲突，请先载入最新版本。')
      const result = await saveNowRef.current?.()
      if (!result?.ok) throw result?.error || new Error(saveError || '保存失败')
      if (dirtyRef.current) throw new Error('有新输入正在保存，请稍后重试。')
    }
    return activeRef.current?.revision || 0
  }, [saveError])

  async function checkpoint(meeting, kind) {
    const seq = editSeqRef.current
    const session = drafts.current
    try {
      if (activeRef.current !== meeting) throw new Error('当前内容已更新，请核对后重试。')
      const expectedRevision = await flushActive()
      await mwApi('snapshot.create', { id:meeting.id, expectedRevision, kind })
      if (drafts.current !== session || editSeqRef.current !== seq ||
          activeRef.current?.revision !== expectedRevision || activeRef.current?.id !== meeting.id)
        throw new Error('备份期间会议已变化，请核对后重试。')
      return true
    } catch (e) {
      notify('未替换当前内容。' + errorMessage(e), 'error')
      return false
    }
  }

  function adoptServerMeeting(meeting, summary) {
    if (!meeting || activeRef.current?.id !== meeting.id || meeting.revision < activeRef.current.revision) return
    if (dirtyRef.current) {
      const current = activeRef.current
      if (meeting.revision === current.revision + 1) {
        activeRef.current = {...current,revision:meeting.revision,exports:meeting.exports}
        setActive(activeRef.current)
      }
      return
    }
    activeRef.current = meeting
    setActive(meeting)
    dirtyRef.current = false
    saveBlockedRef.current = false
    editSeqRef.current += 1
    setSaveState('saved'); setSaveError('')
    setLastSavedAt(meeting.updatedAt)
    drafts.current.commit(meeting, true)
    if (summary) upsertSummary(summary)
  }

  async function refreshData() {
    const data = await mwApi('bootstrap')
    applyBootstrapData(data)
    return data
  }
  const refreshDataRef = useRef(null)
  refreshDataRef.current = refreshData
  const refreshDataStable = useCallback(async () => await refreshDataRef.current(), [])
  const updateWorkspace = useCallback(async (updater, customKey) => {
    const current = workspaceRef.current
    const next = typeof updater === 'function' ? updater(current) : updater
    const res = await mwApi('workspace.save', { workspace: next, customKey })
    workspaceRef.current = res.workspace
    setWorkspace(res.workspace)
    if (res.templates) setTemplates(res.templates)
    return res.workspace
  }, [])

  function calendarOrigin() {
    const current = viewRef.current
    return current.page === 'calendar' || (current.page === 'meeting' && current.fromCalendar)
  }
  function ensureDraft() {
    if (!dirtyRef.current || drafts.current.write(activeRef.current)) return true
    notify('本机草稿写入失败，已暂停离开。请先复制内容或重试保存。', 'error')
    return false
  }
  async function openMeeting(id, tab, options = {}) {
    if (followupQueueRef.current.dirty()) {
      try { await flushFollowupEdits() } catch {return false}
    }
    if (viewRef.current.page === 'meeting' && activeRef.current?.id === id && !options.force) {
      if (tab) setView(v => ({ ...v, tab }))
      return true
    }
    if (!options.skipFlush && viewRef.current.page === 'meeting' && activeRef.current) {
      try { await flushActive() }
      catch (error) {
        if (!ensureDraft()) return false
        if (!window.confirm(`切换会议前保存失败：${errorMessage(error)}\n\n仍要切换吗？未保存内容已留在本机草稿，可在下次打开该会议时恢复。`)) return false
      }
    }
    if (viewRef.current.page === 'meeting') {
      // Keep the focused editor mounted and inert until the next meeting replaces it.
      if (!contentRef.current?.querySelector('.mw-body-focus')) setActive(null)
      activeRef.current = null; dirtyRef.current = false
      clearTimeout(saveTimerRef.current)
    }
    const request = ++openSeq.current
    setMeetingLoading(true); setSaveError(''); setRecovery(null)
    try {
      const data = await mwApi('meeting.get', { id })
      if (request !== openSeq.current) return false
      const meeting = data.meeting
      activeRef.current = meeting
      setActive(meeting)
      dirtyRef.current = false
      saveBlockedRef.current = false
      setSaveState('saved'); setLastSavedAt(meeting.updatedAt)
      const last = readViewSetting(id + '.tab', null)
      const restored = ['info', 'record', 'minutes', 'actions', 'followups'].includes(last) && last
      const defaultTab = tab || restored || options.fallbackTab || (meeting.minutes?.data ? 'minutes' : (meeting.record?.plainText ? 'record' : (meeting.status === 'recording' || meeting.status === 'to-organize' ? 'record' : 'info')))
      recordJump.current = options.recordJump || null
      setView({ page: 'meeting', id, tab: defaultTab, fromCalendar: options.fromCalendar ?? calendarOrigin() })
      drafts.current = recoverySession(meeting)
      setRecovery(drafts.current.find())
      setMeetingLoading(false)
      return true
    } catch (error) {
      if (request !== openSeq.current) return false
      setActive(null)
      setMeetingLoading(false)
      notify(`打开会议失败：${errorMessage(error)}`)
      setView({ page: calendarOrigin() ? 'calendar' : 'meetings' })
      return false
    }
  }

  async function navigate(page, payload = {}) {
    if (viewRef.current.page === 'settings' && page === 'settings' && !payload.section) return
    if (page !== 'record-quick' && !canLeaveSettings()) return
    if (followupQueueRef.current.dirty()) {
      try {await flushFollowupEdits()} catch {return}
    }
    if (page === 'record-quick') {
      setCreateSeed({ initial: {}, quick: true })
      return
    }
    if (page === 'meeting') { await openMeeting(payload.id, payload.tab); return }
    const next = { page }
    if (viewRef.current.page === 'meeting' && activeRef.current) {
      try { await flushActive() }
      catch (error) {
        if (!ensureDraft()) return
        if (!window.confirm(`离开会议前保存失败：${errorMessage(error)}\n\n仍要离开吗？未保存内容已留在本机草稿。`)) return
      }
      activeRef.current = null; setActive(null); dirtyRef.current = false
      clearTimeout(saveTimerRef.current)
      setSaveState('saved'); setSaveError(''); setRecovery(null)
    }
    openSeq.current++
    setMeetingLoading(false)
    if (!MW_PAGE_IDS.includes(page)) { setView({ page: 'home' }); return }
    if (page === 'settings' && payload.section) next.section = payload.section
    setView(next)
  }
  async function reloadActiveFromServer() {
    const current = activeRef.current
    if (!current) return
    if (!ensureDraft()) return
    if (!window.confirm('载入服务器上最新保存的版本？\n当前未保存的修改仍保留在本机草稿中；载入后可在提示条中选择恢复。')) return
    dirtyRef.current = false; saveBlockedRef.current = false
    setSaveError(''); setSaveState('saved')
    const id = current.id
    const tab = viewRef.current.tab || 'record'
    await openMeeting(id, tab, { force: true, skipFlush: true })
  }

  async function loadInitial() {
    setLoadingBoot(true); setBootError('')
    try {
      const data = await mwApi('bootstrap')
      applyBootstrapData(data)
      await followupQueueRef.current.recover(data.dataDir, data.followUps || []).catch(() => {})
      const nav = readSavedNavigation()
      let restored = false
      if (nav?.page === 'meeting' && nav.id && data.meetings?.some(m => m.id === nav.id && !m.deletedAt)) {
        restored = await openMeeting(nav.id, nav.tab || undefined, { skipFlush: true, fromCalendar: !!nav.fromCalendar })
      }
      if (!restored) {
        if (nav && MW_PAGE_IDS.includes(nav.page)) setView({ page: nav.page, ...(nav.page === 'settings' && nav.section ? { section: nav.section } : {}) })
        else setView({ page: nav?.page === 'meeting' ? 'workspace' : 'home' })
      }
      if (data.loadWarnings?.length) notify(`数据加载提示：${data.loadWarnings.join('；')}`, 'info', 7000)
    } catch (error) {
      setBootError(errorMessage(error))
    } finally { setLoadingBoot(false) }
  }
  useEffect(() => { void loadInitial() }, [])
  useEffect(() => {
    let stopped = false, timer
    async function poll() {
      try {
        if (manualSync.current) return
        const state = await mwApi('sync.status')
        if (stopped || manualSync.current) return
        setSync(state)
        if (state.last?.applied && lastAppliedSync.current !== state.last.at) {
          await refreshDataStable()
          if (['meeting', 'knowledge'].includes(viewRef.current.page))
            notify('收到远程更新。请先保留未保存的编辑，再重新打开当前内容查看。', 'info')
        }
        lastAppliedSync.current = state.last?.at
      } catch {} finally {
        if (!stopped) timer = setTimeout(poll, 5000)
      }
    }
    void poll()
    return () => { stopped = true; clearTimeout(timer) }
  }, [refreshDataStable])
  useEffect(() => { if (!loadingBoot && workspace) saveNavigation(view) }, [view, loadingBoot, workspace])
  useEffect(() => {
    const flushPending = () => { void followupQueueRef.current.flush().catch(() => {}) }
    const unload = event => {
      if (followupQueueRef.current.dirty()) {
        flushPending()
        event.preventDefault(); event.returnValue = ''
      }
      if (settingsLeave.current) { event.preventDefault(); event.returnValue = '' }
      if (dirtyRef.current) {
        drafts.current.write(activeRef.current)
        event.preventDefault(); event.returnValue = ''
      }
    }
    const pagehide = () => { flushPending(); if (dirtyRef.current) { drafts.current.write(activeRef.current); void saveNowRef.current?.() } }
    const visibility = () => {
      if (document.visibilityState !== 'hidden') return
      flushPending()
      if (dirtyRef.current) void saveNowRef.current?.()
    }
    window.addEventListener('beforeunload', unload)
    window.addEventListener('pagehide', pagehide)
    document.addEventListener('visibilitychange', visibility)
    return () => { flushPending(); window.removeEventListener('beforeunload', unload); window.removeEventListener('pagehide', pagehide); document.removeEventListener('visibilitychange', visibility) }
  }, [])

  function handleNewMeeting(seed = {}) { setCreateSeed(seed) }
  async function createMeeting(fields, mode) {
    if (!canLeaveSettings()) throw new Error('已取消新建会议。')
    await flushActive()
    const res = await mwApi('meeting.create', { meeting: fields })
    upsertSummary(res.summary)
    if (res.followUps) setFollowUps(res.followUps)
    if (dirtyRef.current) {
      setCreateSeed(null)
      notify('已创建会议。当前修改尚未保存，请稍后从会议管理打开新会议。')
      return
    }
    openSeq.current++
    setMeetingLoading(false)
    drafts.current = recoverySession(res.meeting)
    activeRef.current = res.meeting
    setActive(res.meeting)
    dirtyRef.current = false; saveBlockedRef.current = false
    setSaveState('saved'); setSaveError(''); setLastSavedAt(res.meeting.updatedAt)
    setRecovery(null)
    const fromCalendar = calendarOrigin()
    if (fromCalendar && res.meeting.date) setCalendarDay(res.meeting.date)
    setView({ page: 'meeting', id: res.meeting.id, fromCalendar, tab: mode === 'record' ? 'record' : 'info' })
    setCreateSeed(null)
    notify?.(mode === 'record' ? '会议已创建，可以直接开始记录。' : '会议已创建，可以在“会议信息”中继续完善或直接进入会议记录。')
  }
  function handleCreateSeedClose() { setCreateSeed(null) }

  async function duplicateMeeting(id) {
    try {
      await flushActive()
      const res = await mwApi('meeting.duplicate', { id })
      upsertSummary(res.summary)
      await openMeeting(res.meeting.id, 'info')
      notify('已创建会议副本：只复用了基本信息、人员（实际参会已重置）和资料名称，未复制会议记录、正式纪要、行动事项或个人跟进。')
    } catch (error) { notify(`复制会议失败：${errorMessage(error)}`, 'error') }
  }
  async function deleteMeeting(summary) {
    if (!window.confirm(`删除“${summary.title || '未命名会议'}”？\n会议会进入回收站，可稍后恢复；不会永久删除数据文件。`)) return
    try { const res = await mwApi('meeting.delete', { id: summary.id }); upsertSummary(res.summary); notify('会议已移入回收站，可在会议管理的“回收站”中恢复。') }
    catch (error) { notify(`删除失败：${errorMessage(error)}`, 'error') }
  }
  async function restoreMeeting(id) {
    try { const res = await mwApi('meeting.restore', { id }); upsertSummary(res.summary); notify('会议已从回收站恢复。') }
    catch (error) { notify(`恢复失败：${errorMessage(error)}`, 'error') }
  }
  async function toggleArchive(summary) {
    try {
      const got = await mwApi('meeting.get', { id: summary.id })
      const m = got.meeting; const now = nowIso()
      if (m.status === 'archived') { m.status = m.archivedFrom || (m.minutes.data ? 'draft' : 'to-organize'); m.archivedAt = null; m.archivedFrom = null; m.updatedAt = now }
      else { m.archivedFrom = m.status; m.status = 'archived'; m.archivedAt = now; m.updatedAt = now }
      const res = await mwApi('meeting.save', { meeting: m, expectedRevision: m.revision })
      upsertSummary(res.summary); if (res.followUps) setFollowUps(res.followUps)
      notify(m.status === 'archived' ? '会议已归档。归档会议中的个人跟进事项仍可继续处理。' : '会议已取消归档。')
    } catch (error) { notify(`归档操作失败：${errorMessage(error)}`, 'error') }
  }

  if (!followupQueueRef.current) {
    followupQueueRef.current = followupQueue(
      payload => mwApi('followup.patch', payload),
      (id, patch, result) => {
        if (result?.meeting) upsertSummary(result.meeting)
        setFollowUps(prev => prev.map(f => f.id === id ? { ...f, ...patch } : f))
      },
      message => notify(message, 'error'),
    )
  }
  const { edit: patchFollowupStable, flush: flushFollowupEdits } = followupQueueRef.current

  async function completeFollowupFromHome(f) {
    patchFollowupStable(f.id, f.meetingId, { completed: true }, true)
  }
  async function restoreRecovery() {
    if (!recovery?.meeting) return
    const current = activeRef.current
    if (!current || current.id !== recovery.meeting.id) return
    if (drafts.current.find()?.raw !== recovery.raw) {
      setRecovery(drafts.current.find())
      return notify('其他窗口已更新草稿，请重新核对。')
    }
    if (dirtyRef.current) return notify('请先保存当前修改，再恢复草稿。', 'error')
    if (!window.confirm('恢复将用本机草稿替换整场会议，包括会议信息、标注和跟进事项。当前原始记录和已有纪要会保留为历史版本。继续吗？')) return
    if (!await checkpoint(current, 'recovery')) return
    const restored = cloneMeetingForEdit(recovery.meeting)
    const at = nowIso()
    const snapshot = { at, kind: 'restore', label: '恢复本机草稿前' }
    const { html, plainText } = current.record
    restored.record.versions = [...current.record.versions, ...drafts.current.pending('record', restored)]
    restored.minutes.versions = [...current.minutes.versions, ...drafts.current.pending('minutes', restored)]
    if ((html || plainText) && (html !== restored.record.html || plainText !== restored.record.plainText))
      restored.record.versions.push({ ...snapshot, id: uid('record-version'), html, plainText, chars: plainText.length })
    if (current.minutes.data && JSON.stringify([current.minutes.data,current.actionItems]) !== JSON.stringify([restored.minutes.data,restored.actionItems]))
      restored.minutes.versions.push({ ...snapshot, id: uid('minutes-version'), ...archiveFields(current, workspace) })
    drafts.current.restoring(recovery)
    restored.exports = current.exports
    if (restored.status === 'finalized') restored.status = 'completed'
    if (restored.archivedFrom === 'finalized') restored.archivedFrom = 'completed'
    delete restored.minutes.finalizedAt
    delete restored.minutes.templateId
    restored.followUps = (restored.followUps || []).map(f => simpleFollowUp(f, current.id))
    restored.id = current.id
    restored.revision = current.revision
    activeRef.current = restored
    setActive(restored)
    dirtyRef.current = true; saveBlockedRef.current = false
    editSeqRef.current += 1
    setSaveState('saving'); setSaveError('')
    setRecovery(null)
    scheduleAutoSave()
    notify('已恢复本机未同步草稿，将重新保存。')
  }
  async function syncNow() {
    if (!sync.enabled || sync.busy || manualSync.current) return
    manualSync.current = true
    setSending(true)
    try {
      await flushActive()
      await flushFollowupEdits()
      const result = await mwApi('sync.run')
      setSync(result)
      const { at, applied, uploaded, conflicts, pending } = result.last
      if (applied) {
        await refreshDataStable()
        lastAppliedSync.current = at
      }
      const messages = [pending ? '本批同步完成，剩余 ' + pending + ' 项待续传' : '同步完成']
      if (uploaded || applied) messages.push('上传 ' + uploaded + ' 项，本机更新 ' + applied + ' 项')
      if (conflicts) messages.push('发现 ' + conflicts + ' 项冲突，请核对保留的版本')
      if (applied && ['meeting', 'knowledge'].includes(viewRef.current.page))
        messages.push('请保留未保存的编辑，再重新打开当前内容查看更新')
      notify(messages.join('。'), 'info', conflicts || applied ? 7000 : 3200)
    } catch (error) {
      notify('未能完成同步：' + errorMessage(error), 'error', 7000)
    } finally {
      manualSync.current = false
      setSending(false)
    }
  }
  function discardRecovery() {
    if (!recovery || !window.confirm('确定丢弃这份未同步的本机草稿？')) return
    drafts.current.discard(recovery)
    setRecovery(drafts.current.find())
  }

  if (loadingBoot) {
    return D({ className: 'mw-root' }, [
      h('style', { key: 'style' }, MW_STYLE),
      D({ key: 'loading', style: { margin: 'auto', padding: 30, textAlign: 'center' } }, [h(Spinner, { key: 's' }), D({ key: 't', style: { marginTop: 8 } }, '正在载入会议工作台…')]),
    ])
  }
  if (bootError || !workspace) {
    return D({ className: 'mw-root' }, [
      h('style', { key: 'style' }, MW_STYLE),
      D({ key: 'err', style: { margin: 'auto', maxWidth: 500, textAlign: 'center', padding: 24 } }, [
        h('h2', { key: 't' }, '会议工作台暂时无法载入'),
        h('p', { key: 'm', className: 'mw-muted' }, bootError || '无法读取工作区数据。'),
        D({ key: 'b', className: 'mw-row', style: { justifyContent: 'center', marginTop: 12 } }, [h(Button, { key: 'r', tone: 'primary', onClick: () => void loadInitial() }, '重试')]),
      ]),
    ])
  }

  const activePageNav = view.page === 'meeting' ? 'workspace' : view.page === 'import' ? 'calendar' : view.page
  const navItems = [
    { id: 'home', label: '首页', page: 'home', icon: 'home' },
    { id: 'meetings', label: '会议管理', page: 'meetings', icon: 'list' },
    { id: 'workspace', label: '工作区', page: 'workspace', icon: 'edit' },
    { id: 'knowledge', label: '会议知识库', page: 'knowledge', icon: 'book' },
    { id: 'calendar', label: '会议日历', page: 'calendar', icon: 'calendar' },
    { id: 'followups', label: '我的跟进', page: 'followups', icon: 'followup' },
    { id: 'settings', label: '设置', page: 'settings', icon: 'settings' },
  ]

  let content = null
  if (meetingLoading && !active) {
    content = D({ key: 'ml', className: 'mw-page', style: { display: 'grid', placeItems: 'center' } }, [h(Spinner, { key: 's' }), D({ key: 't', style: { marginTop: 8 } }, '正在打开会议…')])
  } else if (view.page === 'meeting') {
    if (!active) content = D({ key: 'ml', className: 'mw-page', style: { display: 'grid', placeItems: 'center' } }, '未找到可编辑的会议。')
    else content = h(MeetingDetail, {
      key: active.id, recordJump: recordJump.current?.id === active.id ? recordJump.current : null, meeting: active, workspace, meetings, tab: view.tab || 'info',
      onSetTab: tab => setView(v => ({ ...v, tab })), updateMeeting: mutateActive, onOpenMeeting: openMeeting,
      fromCalendar: view.fromCalendar, onBack: () => { void navigate(view.fromCalendar ? 'calendar' : 'meetings', { back: true }) }, onSaveNow: () => { saveBlockedRef.current = false; void saveNow() }, onFlush: flushActive, onCheckpoint: checkpoint,
      saveState, lastSavedAt, saveError, onReloadActive: reloadActiveFromServer,
      recovery, onRestoreRecovery: restoreRecovery, onDiscardRecovery: discardRecovery,
      onApplySaved: adoptServerMeeting, notify, onGo: (page, payload) => void navigate(page, payload),
      updateWorkspace,
    })
  } else if (view.page === 'workspace') {
    content = h(WorkspaceStart, { meetings, onOpen: openMeeting, onNew: () => handleNewMeeting({}), onBrowse: () => void navigate('meetings') })
  } else if (view.page === 'meetings') {
    content = h(MeetingsView, { key: 'meetings', cache: listSearch.current, meetings, onOpenMeeting: openMeeting, onDuplicate: duplicateMeeting, onDelete: deleteMeeting, onRestore: restoreMeeting, onArchive: toggleArchive, onNewMeeting: () => handleNewMeeting({}), onGo: (page, payload) => void navigate(page, payload), notify })
  } else if (view.page === 'knowledge') {
    content = h(KnowledgeView, { key: 'knowledge', notify })
  } else if (view.page === 'calendar') {
    content = h(CalendarView, { key: 'calendar', onImport: () => void navigate('import', { topNav: true }), meetings, selectedDay: calendarDay, onSelectDay: setCalendarDay, onOpenMeeting: openMeeting, onNewMeeting: date => handleNewMeeting({ initial: { date } }) })
  } else if (view.page === 'import') {
    content = h(ImportView, { key: `import-${view.nonce || 0}`, coremail, onRefreshSummaries: refreshDataStable, onOpenMeeting: openMeeting, onGo: (page, payload) => void navigate(page, payload) })
  } else if (view.page === 'followups') {
    content = h(FollowupsView, { key: 'followups', followUps, onOpenMeeting: openMeeting, onPatch: patchFollowupStable })
  } else if (view.page === 'settings') {
    content = h(SettingsView, { sync, setSync, key: `settings-${view.section || ''}`, workspace, templates, models, coremail, defaults, dataDir, loadWarnings, updateWorkspace, refreshData: refreshDataStable, leaveRef: settingsLeave, initialSection: view.section })
  } else {
    content = h(HomeView, { key: 'home', meetings, followUps, onOpenMeeting: openMeeting, onGo: (page, payload) => void navigate(page, payload), onNewMeeting: date => handleNewMeeting({ initial: { date } }), onCompleteFollowUp: completeFollowupFromHome, today })
  }

  return D({ className: 'mw-root' }, [
    h('style', { key: 'style' }, MW_STYLE),
    D({ key: 'topbar', className: 'mw-topbar' }, [
      D({ key: 'brand', className: 'mw-brand' }, [h('span', { key: 'm', className: 'mw-brand-mark' }, h(SidebarPanelIcon, { size: 18 })), h('span', { key: 't' }, '会议工作台')]),
      D({ key: 'nav', className: 'mw-nav', role: 'navigation', 'aria-label': '会议工作台导航' }, navItems.map(item => Btn({ key: item.id, type: 'button', title: item.label, 'aria-label': item.label, 'aria-current': activePageNav === item.id ? 'page' : undefined, className: `mw-navbtn ${activePageNav === item.id ? 'mw-active' : ''}`, onClick: () => void navigate(item.page, { topNav: true }) }, [h('span', { key: 'i', style: { marginRight: 4, verticalAlign: 'middle' } }, h(Icon, { name: item.icon, size: 16 })), item.id === 'settings' ? null : item.label]))),
      h('span', { key: 'sp', className: 'mw-topspacer' }),
      sync.enabled && h(Button, { key: 'sync', tone: 'ghost', size: 'sm', disabled: syncing,
        title: syncing ? '正在同步' : sync.error ? '重试同步 · ' + sync.error : '立即同步已保存的数据',
        onClick: syncNow }, h(Icon, { name: 'refresh', size: 14 }), syncing ? '同步中…' : '立即同步'),
      h(Button, { key: 'new', tone: view.page === 'meeting' ? 'ghost' : 'primary', onClick: () => handleNewMeeting(view.page === 'calendar' ? { initial: { date: calendarDay } } : {}) }, [h(Icon, { key: 'i', name: 'plus', size: 13 }), '新建会议']),
    ]),
    D({ key: 'content', ref: contentRef, 'aria-busy': meetingLoading, style: { flex: '1 1 auto', minHeight: 0, display: 'flex', flexDirection: 'column' } }, content),
    h(Toast, { key: 'toast', value: toast, onClose: clearToast }),
    createSeed ? h(CreateMeetingModal, { key: 'create-modal', onClose: handleCreateSeedClose, onCreate: createMeeting, quick: createSeed.quick, initial: createSeed.initial || {}, notify }) : null,
  ])
}

class MeetingWorkbenchErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return D({ className: 'mw-root' }, [
        h('style', { key: 'style' }, MW_STYLE),
        D({ key: 'e', style: { margin: 'auto', padding: 24, maxWidth: 560, textAlign: 'center' } }, [
          h('h2', { key: 't' }, '会议工作台界面遇到错误'),
          h('p', { key: 'm', className: 'mw-muted' }, '请重新加载界面并核对最近的修改和本机草稿。若问题持续，请查看 DSH 日志。'),
          h('pre', { key: 'p', className: 'mw-pre', style: { marginTop: 10, textAlign: 'left' } }, String(this.state.error?.message || this.state.error)),
          h('button', { key: 'r', type: 'button', className: 'mw-btn mw-btn-primary', style: { marginTop: 12 }, onClick: () => window.location.reload() }, '重新加载界面'),
        ]),
      ])
    }
    return this.props.children
  }
}

function MeetingWorkbenchRoot() { return h(MeetingWorkbenchErrorBoundary, null, h(MeetingWorkbenchApp, null)) }

function apply(ctx) {
  runtimeCtx = ctx
  ctx.effect(() => {
    const offMain = ctx.slots.inject('main', () => ctx.slots.register({
      name: 'main', key: 'meeting-workbench',
    }, MeetingWorkbenchRoot))
    const offSide = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
      name: 'sidebar.panellist', id: 'meeting-workbench', order: 20,
      label: () => '会议工作台',
    }, SidebarPanelIcon))
    return () => { offMain(); offSide() }
  }, 'meeting-workbench: main and sidebar entries')
}

module.exports = { inject: ['slots', 'locale', 'uiWorkspace'], apply }

    return module.exports;
  }
});
