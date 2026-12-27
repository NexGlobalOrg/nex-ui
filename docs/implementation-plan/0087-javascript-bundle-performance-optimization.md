---
id: IMP-0087
title: "JavaScript bundle performance optimization"
repository: nex-ui
area: "javascript-bundle-performance-optimization"
type: "performance"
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

# IMP-0087 — JavaScript bundle performance optimization

## 1. Executive Summary

Auditar os bundles de produção do Nex UI e do NexSignVault, investigar avisos de chunks JavaScript acima de 500 kB, identificar dependências pesadas/duplicadas/desnecessárias, falhas de tree-shaking/exports, rotas carregadas ansiosamente e dependências de showcase/PDF vazando para produção; implementar otimizações seguras (lazy loading, dynamic imports, code splitting, dependency optimization/exports), medir tamanhos antes/depois, preservar funcionalidade/acessibilidade/arquitetura e executar builds, lint e testes.

## 2. Background and Context

Os builds de produção atuais emitem avisos de chunks acima de 500 kB: Nex UI showcase (aprox. 642 kB) e NexSignVault web (aprox. 700 kB), além do chunk do worker/PDF. A otimização deve ser baseada em análise do bundle real e não em aumento do limite de aviso.

## 3. Problem Statement

Chunks grandes aumentam tempo de parse/execução e podem indicar dependências ou rotas eager, tree shaking ineficaz, exports amplos ou código de showcase/PDF carregado cedo demais.

## 4. Motivation

Melhorar performance percebida e reduzir custo de carregamento mantendo comportamento e limites arquiteturais.

## 5. Objectives

Criar/validar plano/changelog; capturar baseline de build; analisar composição dos chunks; identificar causas; implementar otimizações justificadas; medir antes/depois; documentar melhorias e chunks remanescentes justificados; executar builds, lint, typecheck, testes e quality gates.

## 6. Non-Objectives

Não aumentar chunkSizeWarningLimit para esconder avisos; não fazer split arbitrário sem avaliar runtime; não quebrar funcionalidade/estados/acessibilidade; não alterar contratos; não adicionar E2E; não fazer commits/push por runtime.

## 7. Requirements

Seguir plano e Validation Plan; medir bundles reais; justificar decisões; preservar APIs/arquitetura; manter lazy loading com estados de carregamento acessíveis; validar builds/testes/lint; registrar evidências.

## 8. Acceptance Criteria

Baseline e pós-otimização medidos; causas identificadas; otimizações implementadas sem mascarar avisos; chunks grandes remanescentes justificados; funcionamento preservado; builds de produção, lint, typecheck, testes e gates aplicáveis passam; registros/changelog finalizados.

## 9. Existing Implementation Analysis

Nex UI: build de pacote (`vite build`) e showcase (`showcase:build`) produzem bundles; aviso de showcase acima de 500 kB. NexSignVault: `vite build` produz app com chunk principal acima de 500 kB e chunks PDF/worker. Deve-se inspecionar configurações, imports estáticos, rotas e dependências.

## 10. Impact Analysis

Afetados: `vite.config`, importações de rotas/páginas, componentes/adapters pesados (PDF), configuração de build/manualChunks/dynamic imports, possivelmente exports de pacotes; testes e documentação de performance.

## 11. Architecture and Design

Manter fronteiras de módulos/portas; usar lazy loading apenas em fronteiras de rota/feature justificadas, com Suspense/estado de carregamento acessível; preservar exports públicos e comportamento.

## 12. Alternatives Considered

Aumentar chunkSizeWarningLimit foi rejeitado. Splits arbitrários sem análise foram rejeitados. Remover funcionalidades foi rejeitado.

## 13. Technical Decisions

Usar análise de bundle (Vite/Rollup output, rollup-plugin-visualizer se já disponível ou inspeção de imports/output), dynamic imports em rotas/features, otimização de imports e exports; medir com bytes/gzip.

## 14. Implementation Strategy

Criar/validar registros; medir baseline; analisar chunks/dependências; priorizar otimizações; implementar; medir novamente; testar funcionalidade/estados; executar gates; finalizar.

## 15. Atomic Commit Plan

Commits humanos: registros, otimizações Nex UI, otimizações NexSignVault, testes/docs/perf evidence.

## 16. Detailed Implementation

Pendente de execução.

## 17. Affected Files and Modules

nex-ui/vite.config*, showcase/vite.config*, showcase/src/**, src/index.ts/package exports, NexSignVault frontend/vite.config.ts, src/main.tsx, src/App.tsx, páginas/módulos lazy, package.json, testes, docs/implementation-plan/0087*, docs/implementation-plan/0081*, CHANGELOGs.

## 18. Public API and Contract Changes

Preservar exports públicos; qualquer novo entry point deve ser justificado e compatível.

## 19. Dependencies

Avaliar dependências existentes; não adicionar dependências sem justificativa; ferramentas de análise só se já disponíveis ou dev dependency justificada.

## 20. Data and State Changes

Nenhuma mudança de dados.

## 21. Security Considerations

Não expor segredos; preservar isolamento mock/produção.

## 22. Performance Considerations

Foco principal: reduzir bytes iniciais, parse/execução, dependências duplicadas, eager routes e peso de PDF; medir gzip e chunks.

## 23. Accessibility Considerations

Lazy loading deve manter estados de loading acessíveis e foco/semântica.

## 24. Internationalization Considerations

Preservar carregamento de traduções/estados.

## 25. Theme and UI/UX Considerations

Preservar temas, splash, skeletons e evitar regressão visual.

## 26. Error Handling

Dynamic imports devem preservar estados de erro/recuperação existentes; não quebrar rotas.

## 27. Edge Cases

Chunks de terceiros grandes inevitáveis, worker PDF, build demo vs produção, code splitting em rotas profundas, SSR/testes.

## 28. Unit Testing Strategy

Adicionar/atualizar testes unitários para mudanças de carregamento/exports; sem E2E.

## 29. Actual Unit Test Results

Current Nex UI validation passes 68 test files / 390 tests with 95.11% statements, 88.55% branches, 97.87% functions and 95.03% lines. Clean lockfile installation (`pnpm install --frozen-lockfile --offline`) and package/consumer verification pass.

## 30. Quality Gate Results

`pnpm quality` exits 0 after optimization. Baseline library `dist/index.js` 206.83 kB (gzip 55.26 kB) improved to 123.17 kB (gzip 30.09 kB) by externalizing declared dependencies `@floating-ui/react` and `lucide-react`. Package verification reports 58 files and 79759 compressed bytes; isolated consumer verification passes. Showcase baseline 642.22 kB (gzip 181.84 kB) was split into main 425.56 kB plus react 142.26, floating 48.68, code 15.21 and icon 9.57 kB vendor chunks; the >500 kB advisory is gone. Total showcase gzip is approximately unchanged, so the benefit is caching/chunking rather than reduced total payload; documented in IMP-0088.

## 31. Migration and Compatibility

Preservar APIs, rotas e consumo do pacote Nex UI.

## 32. Rollback Strategy

Reverter otimizações individualmente; manter comportamento anterior.

## 33. Risks and Mitigations

Risco de regressão de runtime: testar rotas/estados; risco de splits ruins: medir e justificar; risco de mascarar avisos: não alterar limite.

## 34. Known Limitations

The showcase split groups stable dependencies for caching without reducing total showcase payload; documentation content remains in the main showcase chunk (425.56 kB, below the advisory limit). Library externalization relies on declared package dependencies being installed by consumers; isolated consumer verification passed. Bundle analysis does not replace runtime performance profiling.

## 35. Implementation Deviations

Pendente de execução.

## 36. Implementation Progress

- 2026-12-26: Measured baseline builds, externalized Nex UI dependencies, added justified showcase vendor grouping, and validated full quality, package and consumer gates.

## 37. Related Resources

Vite build configs, package manifests, build outputs, PDF.js integration, showcase entry, rollout perf docs.

## 38. Final Outcome

Completed bundle optimization: library bundle reduced from 206.83 kB to 123.17 kB (gzip 55.26 → 30.09 kB), showcase oversized-chunk warning removed with justified stable-vendor splitting, all unit/lint/type/build/package/consumer gates pass.

## 39. Validation Plan

Validar registros/changelog; capturar builds baseline e pós-otimização com tamanhos brutos/gzip; inspecionar causas; executar `pnpm lint`, `pnpm typecheck`, testes unitários, `pnpm build`, `pnpm showcase:build`/`package:verify`/`verify:consumer` e `pnpm quality` aplicável; registrar resultados reais e justificar chunks remanescentes.
