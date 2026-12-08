# Calcula o contraste WCAG 2.2 de todos os pares texto/fundo usados, lendo design/tokens.json.
# Uso: python -X utf8 design/contraste.py design/tokens.json  (sai com 1 se algum par obrigatório falhar)
import json, sys
tok = json.load(open(sys.argv[1], encoding="utf-8"))["cores"]
def lin(c):
    c /= 255
    return c/12.92 if c <= 0.04045 else ((c+0.055)/1.055)**2.4
def L(h):
    h = h.lstrip('#'); r, g, b = (int(h[i:i+2], 16) for i in (0, 2, 4))
    return 0.2126*lin(r) + 0.7152*lin(g) + 0.0722*lin(b)
def ratio(a, b):
    la, lb = sorted([L(a), L(b)], reverse=True)
    return (la+0.05)/(lb+0.05)
# (frente, fundo, tipo, uso)  tipo: N = texto normal 4.5; G = texto grande 3; C = componente/foco 3; D = decorativo (sem mínimo)
P = [
 ("texto","fundo","N","Corpo de texto em seções claras"),
 ("texto","superficie","N","Corpo no cartão de cardápio, faixa de entrega"),
 ("textoSuave","fundo","N","Microtexto, data e plataforma das avaliações"),
 ("textoSuave","superficie","N","Microtexto no cartão de cardápio e na faixa de entrega"),
 ("primaria","fundo","N","Títulos, link, texto do botão secundário, seletor de idioma ativo"),
 ("primaria","superficie","N","Títulos e botão secundário sobre papel"),
 ("primariaTexto","primaria","N","Texto do botão primário (claro)"),
 ("primariaTexto","primariaHover","N","Botão primário em hover"),
 ("primariaTexto","secundariaProfunda","N","Botão primário ativo (pressionado)"),
 ("primaria","linha","N","Botão secundário claro ativo (pressionado)"),
 ("sobreEscuro","secundaria","N","Texto em seção toalha (O que servimos, CTA final)"),
 ("sobreEscuroSuave","secundaria","N","Legenda e microtexto na seção toalha"),
 ("sobreEscuro","secundariaProfunda","N","Faixa sazonal, Festas, rodapé, barra fixa, banner de cookies"),
 ("sobreEscuroSuave","secundariaProfunda","N","Microtexto no rodapé e em Festas"),
 ("primaria","superficie","N","Botão primário escuro (fundo papel, texto marinho)"),
 ("primaria","fundo","N","Botão primário escuro em hover"),
 ("primaria","linha","N","Botão primário escuro ativo"),
 ("sobreEscuro","linhaEscuro","N","Botão secundário escuro em hover"),
 ("acento","secundariaProfunda","N","Título 'Festas de fim de ano' e destaque da faixa sazonal"),
 ("acento","secundaria","N","Estrelas e ornamento dourado em seção toalha (se usado)"),
 ("acentoTexto","acento","N","Botão dourado de Festas"),
 ("acentoTexto","acentoHover","N","Botão dourado em hover"),
 ("desabilitadoTexto","desabilitadoFundo","N","Botão desabilitado (isento pela WCAG, mantido legível)"),
 ("alerta","fundo","N","Mensagem de erro"),
 ("sucesso","fundo","N","Mensagem de confirmação"),
 ("primaria","fundo","C","Borda 2 px do botão secundário claro; ícone do acordeão; marcador do idioma ativo"),
 ("primaria","superficie","C","Borda do selo de destaque no cartão de cardápio"),
 ("sobreEscuro","secundaria","C","Borda 2 px do botão secundário escuro (toalha)"),
 ("sobreEscuro","secundariaProfunda","C","Borda 2 px do botão secundário escuro (barra fixa, rodapé)"),
 ("superficie","secundaria","C","Limite do botão primário escuro contra a toalha"),
 ("superficie","secundariaProfunda","C","Limite do botão primário escuro contra o marinho profundo"),
 ("acento","secundariaProfunda","C","Limite do botão dourado contra o marinho profundo"),
 ("primaria","fundo","C","Limite do botão primário claro contra o fundo"),
 ("primaria","superficie","C","Limite do botão primário claro contra o papel"),
 ("focoClaro","fundo","C","Contorno de foco em fundo claro"),
 ("focoClaro","superficie","C","Contorno de foco sobre papel (cartão de cardápio, entrega)"),
 ("focoEscuro","secundaria","C","Contorno de foco na toalha"),
 ("focoEscuro","secundariaProfunda","C","Contorno de foco no marinho profundo"),
 ("mare","fundo","D","Linha d'água (horizonte) em fundo claro"),
 ("linha","fundo","D","Filetes divisórios em fundo claro"),
 ("linhaEscuro","secundaria","D","Filetes divisórios na toalha"),
]
lim = {"N":4.5, "G":3.0, "C":3.0, "D":0}
nome = {"N":"texto normal","G":"texto grande","C":"componente / foco","D":"decorativo"}
falhas = 0
print("| Frente | Fundo | Hex | Razão | Mínimo | Resultado | Uso |")
print("|---|---|---|---|---|---|---|")
for f, b, t, uso in P:
    r = ratio(tok[f], tok[b])
    if t == "D":
        res = "isento (não informa)"
    elif r >= lim[t]:
        res = "passa"
    else:
        res = "FALHA"; falhas += 1
    print(f"| `{f}` | `{b}` | {tok[f]} / {tok[b]} | {r:.2f}:1 | {nome[t]} {lim[t] if lim[t] else ''} | {res} | {uso} |".replace(" 0 |"," |"))
# Pares proibidos (documentados para ninguém usar)
print()
print("PROIBIDOS")
for f, b, uso in [("acento","fundo","Dourado como texto em fundo claro"),("acento","superficie","Dourado como texto sobre papel"),("mare","fundo","Maré como texto"),("primaria","secundaria","Marinho sobre toalha"),("focoEscuro","superficie","Foco dourado herdado dentro do cartão de papel"),("branco","verdeWhatsApp","Branco sobre verde do WhatsApp")]:
    a = tok.get(f, {"branco":"#FFFFFF"}.get(f)); c = tok.get(b, {"verdeWhatsApp":"#25D366"}.get(b))
    print(f"| `{f}` | `{b}` | {a} / {c} | {ratio(a,c):.2f}:1 | {uso} |")
print("falhas:", falhas, file=sys.stderr)
sys.exit(1 if falhas else 0)
