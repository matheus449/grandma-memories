# Grandma Memories — Edição Studio

Simulador original de restauração de uma mansão em 3D, com exploração isométrica, memórias da infância, limpeza de objetos, restauração de móveis e vizinhos.

## Executar localmente

Requer um navegador atualizado. Na raiz deste projeto, execute:

```sh
python -m http.server 8000 --directory dist
```

Abra http://localhost:8000. Não é necessário instalar dependências de JavaScript: Three.js está incluído em `dist/vendor/`.

## Desenvolvimento

- `dist/index.html`: entrada do jogo.
- `dist/game.js`, `dist/engine.js`: simulação, mundos e modelos.
- `dist/studio-renderer.js`, `dist/studio-art.js`: renderização, acabamento e otimização.
- `art-source/build-models.py`: fonte dos sete modelos originais produzidos em Blender.
- `dist/audio/`, `dist/music/`: recursos de áudio usados no jogo.
- `dist/vendor/`: Three.js e licença.

A edição Studio mantém os oito ambientes, 40 objetos, 40 memórias, 32 tarefas, o iTab e atividades adicionais. O progresso permanece no navegador, com transferência por código de salvamento. A renderização Three.js utiliza WebGL2; há uma alternativa Canvas quando a aceleração não está disponível.

## Colaboração

Use branches para alterações e revise cada mudança antes de integrar à branch `main`. Preserve a narrativa, a identidade visual, o progresso e as mídias existentes. A hospedagem atual é independente deste repositório; commits não disparam uma publicação automática.

Os recursos de voz e arte fazem parte deste projeto privado. Não os redistribua sem autorização do titular do projeto.
