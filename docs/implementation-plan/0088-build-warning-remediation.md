---
id: IMP-0088
title: "Build warning remediation"
repository: nex-ui
area: "build-warning-remediation"
type: "governance"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0088 — Build warning remediation

## 1. Executive Summary

Investigar e remediar todos os avisos restantes de build de produção do Nex UI, especialmente anotações Rollup do Zod, classificando cada aviso por origem (código próprio, config, dependência direta/transitiva, incompatibilidade ou defeito upstream). Aplicar correções permanentes/versões suportadas quando apropriado, sem suprimir avisos globalmente, sem editar node_modules manualmente e sem upgrades não avaliados; documentar limitações upstream; registrar inventário final e evidências.

## 2. Background and Context

Após otimizações de bundle, o build de produção do Nex UI (showcase e pacote) pode ainda emitir avisos de comentários com anotação @**PURE** dentro de arquivos do Zod 4.6.7, além de eventuais avisos de build/config. É necessário separar defeito upstream de problema corrigível localmente.

## 3. Problem Statement

Avisos persistentes degradam confiança e podem indicar problemas de tree-shaking, compatibilidade de ferramentas ou defeitos em dependências; suprimir globalmente esconderia regressões.

## 4. Motivation

Um build limpo e compreendido garante que avisos futuros sejam acionáveis e que limitações upstream sejam documentadas com impacto avaliado.

## 5. Objectives

Criar/validar plano/changelog; executar instalação limpa e builds de produção; inventariar todos os avisos; classificar origem e impacto; corrigir localmente quando possível; avaliar versões suportadas de dependências; documentar limitações upstream sem supressão global; rodar lint/testes/gates.

## 6. Non-Objectives

Não modificar node_modules manualmente; não suprimir avisos globalmente; não aumentar thresholds; não fazer upgrades breaking sem avaliação; não alterar comportamento/contratos; não fazer commits/push por runtime.

## 7. Requirements

Seguir plano/Validation Plan; executar builds limpos; classificar cada aviso; priorizar correções permanentes/versões suportadas; documentar limitações upstream e impacto; validar lint/testes/builds; registrar evidências.

## 8. Acceptance Criteria

Inventário final de avisos completo com origem/impacto; correções permanentes aplicadas quando disponíveis; nenhuma supressão global; nenhuma edição manual de node_modules; limitações upstream documentadas; builds/lint/testes/gates passam; registros/changelog finalizados.

## 9. Existing Implementation Analysis

O Nex UI usa Vite 7.3.8/Rollup para biblioteca e showcase; Zod 4.6.7 aparece via validação/showcase? A biblioteca Nex UI não depende de Zod; showcase/build pode? O build do NexSignVault depende de Zod 4.6.7 e emite avisos de anotação @**PURE** em zod/v4/core/util.js e regexes.js. Inventário exato será obtido por builds limpos.

## 10. Impact Analysis

Afetados: configs Vite/Rollup, dependências diretas/transitivas relevantes, scripts de verificação e documentação/registros; sem mudanças de API.

## 11. Architecture and Design

Correções devem ser no código/config do projeto ou em versão suportada da dependência; não mascarar avisos com onwarn global ou patches manuais em node_modules.

## 12. Alternatives Considered

Suprimir com onwarn/plugin foi rejeitado; editar node_modules manualmente foi rejeitado; upgrade cego foi rejeitado sem avaliar suporte/impacto.

## 13. Technical Decisions

Coletar saída completa de builds limpos; rastrear arquivos de aviso até o pacote; verificar versões disponíveis e notas; aplicar correção local/versão suportada somente com evidência; documentar avisos upstream remanescentes e impacto.

## 14. Implementation Strategy

Criar/validar registros; instalação limpa/builds; inventariar avisos; analisar Zod/outros; corrigir/evaluate; validar; documentar; finalizar.

## 15. Atomic Commit Plan

Commits humanos: registros, correções de config/dependência justificadas, testes/docs.

## 16. Detailed Implementation

Pendente de execução.

## 17. Affected Files and Modules

vite.configs, showcase configs, package manifests/lockfile (somente se suportado/avaliado), scripts, docs/implementation-plan/0088*, CHANGELOG.

## 18. Public API and Contract Changes

Nenhuma mudança planejada.

## 19. Dependencies

Avaliar versões suportadas; não modificar node_modules manualmente; upgrades apenas com impacto avaliado.

## 20. Data and State Changes

Nenhuma.

## 21. Security Considerations

Não enfraquecer dependências/segurança; avaliar versão oficial.

## 22. Performance Considerations

Manter ganhos de bundle e tree-shaking.

## 23. Accessibility Considerations

Não aplicável.

## 24. Internationalization Considerations

Não aplicável.

## 25. Theme and UI/UX Considerations

Não aplicável.

## 26. Error Handling

Registrar avisos e limitações com evidência; não esconder erros.

## 27. Edge Cases

Avisos de comentários @**PURE** em dependências transitivas, duplicação de versões, builds demo vs produção, worker PDF.

## 28. Unit Testing Strategy

Executar suíte existente e testes focados de config/verificação; sem E2E.

## 29. Actual Unit Test Results

Current Nex UI validation: `pnpm quality` passes 68 test files / 390 tests with 95.11% statements, 88.55% branches, 97.87% functions, 95.03% lines. Clean lockfile install (`pnpm install --frozen-lockfile --offline`), lint, typecheck, package verification and isolated consumer verification pass.

## 30. Quality Gate Results

Final build-warning inventory for Nex UI: **zero warnings** in library `pnpm build` and showcase `pnpm showcase:build` after compilation. Showcase chunks are all below the advisory limit (main 425.56 kB; react-vendor 142.26; floating-vendor 48.68; code-vendor 15.21; icon-vendor 9.57). No `chunkSizeWarningLimit` change, no global Rollup warning suppression and no manual node_modules edits were introduced. Package verification reports 58 files / 79759 compressed bytes; consumer verification passes.

## 31. Migration and Compatibility

Preservar APIs/versões suportadas e lockfile coerente.

## 32. Rollback Strategy

Reverter correções de config/dependência individualmente.

## 33. Risks and Mitigations

Risco de upgrade quebrar: testar/lockfile/revisar; risco de mascarar avisos: proibido; risco de patch insustentável: documentar upstream.

## 34. Known Limitations

No remaining build warnings originate in Nex UI source, configuration or direct/transitive dependencies. Verification included a forced full relink install (`pnpm install --frozen-lockfile --force --offline`, 518 packages reused from the store) followed by a full `pnpm quality` run, plus package and isolated-consumer verification; all passed.

## 35. Implementation Deviations

Pendente de execução.

## 36. Implementation Progress

2026-12-26: Captured clean production build warnings, tracked causes to bundle composition, applied justified library externalization and showcase vendor grouping, reran clean lockfile install/build/lint/tests/quality/package/consumer checks, and recorded the zero-warning inventory.

## 37. Related Resources

Vite build logs, Zod package files, package manifests, lockfile, tooling docs.

## 38. Final Outcome

Completed: Nex UI production library and showcase builds emit zero warnings; all unit, lint, typecheck, format, package and isolated-consumer gates pass.

## 39. Validation Plan

Validar registros/changelog; executar instalações lockfile/limpas, builds de produção (Nex UI library/showcase), lint, typecheck, testes e gates; capturar saída completa de avisos; classificar/rastrear cada aviso; verificar versões suportadas; registrar inventário e evidências.
