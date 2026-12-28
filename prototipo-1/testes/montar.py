#!/usr/bin/env python3
"""Gera a página de testes da loja: o jogo de verdade com o painel que troca de arrumação.
uso: python3 montar.py PASTA_DE_SAIDA   (copia também core.js e bob.js)"""
import pathlib, shutil, sys

aqui = pathlib.Path(__file__).resolve().parent
jogo, saida = aqui.parent, pathlib.Path(sys.argv[1])
saida.mkdir(parents=True, exist_ok=True)
t = (jogo / 'index.html').read_text()


def troca(de, para):
    global t
    assert t.count(de) == 1, (t.count(de), de[:80])
    t = t.replace(de, para)


# começa do zero (sem partida guardada) e cola o painel no mesmo escopo do jogo
troca("  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data ? hot.data : {});\n", "  boot({});\n" + (aqui / 'painel.js').read_text())
troca('<title>Protótipo puzzle roguelite</title>', '<title>Testes da loja</title>')
i = t.index('<meta name="claude:search" content="'); f = t.index('>', i) + 1
t = t[:i] + ('<meta name="claude:search" content="Página de testes da loja de um puzzle de blocos com camada roguelite, em pixel art escura. A pessoa troca entre '
             'três arrumações da mesma loja (fileiras separadas, um bloco só e faixa única), escolhe quantas relíquias e itens já tem, e pode comprar, vender e jogar a fase pra comparar.">') + t[f:]
(saida / 'index.html').write_text(t)
for n in ('core.js', 'bob.js'):
    shutil.copy(jogo / n, saida / n)
print('ok:', saida / 'index.html')
