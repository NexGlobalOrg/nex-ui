---
id: IMP-0086
title: "Complete visual readiness validation"
repository: nex-ui
area: "complete-visual-readiness-validation"
type: "governance"
status: IN_PROGRESS
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0086 — Complete visual readiness validation

## 1. Executive Summary

Executar validação visual completa do Nex UI e do NexSignVault com aplicações reais: inspecionar todo o showcase de componentes e todas as páginas do produto em 320, 375, 390, 768, 1024, 1440 e 1920px, em temas claro e escuro; validar alinhamento, padding, tipografia, responsividade, tabelas, paginação, dropdowns, diálogos, transições, loading/skeletons, vazios/erros, formulários, navegação e splash; corrigir problemas visuais confirmados, aplicar correções reutilizáveis no Nex UI, atualizar skills/enforcement e registrar evidências reais.

## 2. Background and Context

Os dois repositórios possuem gates de qualidade verdes e audits anteriores parciais (IMP-0079/0080/0081 no Nex UI; IMP-0071/0072/0073 no NexSignVault), mas faltava uma validação visual completa e sistemática com aplicações em execução, larguras representativas e ambos os temas. Problemas visuais recorrentes (overflow, filtros comprimidos, abas cortadas, popup com configurações, tema do playground) foram identificados em audits anteriores e precisam ser verificados/corrigidos.

## 3. Problem Statement

Gates unitários não comprovam layout renderizado, contraste, alinhamento, padding, posicionamento de overlays, transições ou comportamento responsivo em larguras reais. Sem inspeção completa, defeitos visuais recorrentes podem permanecer ou reaparecer.

## 4. Motivation

Uma validação visual baseada em evidências garante que o produto e a biblioteca sejam realmente usáveis, acessíveis e visualmente consistentes antes da entrega.

## 5. Objectives

Criar/validar registros; executar skills de design visual, acessibilidade, responsividade, arquitetura de componentes e motion; inspecionar showcase e páginas nas larguras/temas definidos; corrigir problemas confirmados (compartilhados no Nex UI quando reutilizáveis); atualizar skills e enforcement automatizado confiável; adicionar/atualizar testes unitários; registrar screenshots/medições; executar quality gates.

## 6. Non-Objectives

Não introduzir E2E/integração/browser suites automatizadas; não alterar contratos/negócio além do necessário visual; não fazer commits/push por restrição de runtime; não substituir validação visual manual por testes jsdom.

## 7. Requirements

Seguir plano/Validation Plan; usar aplicações reais com mock backend; inspecionar Nex UI showcase completo e todas as páginas NexSignVault; validar 320/375/390/768/1024/1440/1920px em claro/escuro; corrigir apenas problemas confirmados; aplicar correções reutilizáveis no Nex UI; manter acessibilidade/tokens/temas; registrar evidências; sem E2E.

## 8. Acceptance Criteria

Showcase e páginas inventariados; matriz de evidências por largura/tema registrada; problemas confirmados corrigidos; correções compartilhadas no Nex UI; skills/enforcement atualizados quando aplicável; testes unitários/lint/typecheck/docs/design/coverage/build/package/consumer gates passam; registros/changelog finalizados com resultados reais.

## 9. Existing Implementation Analysis

Nex UI possui showcase Vite em `showcase/src`, tokens/temas, testes de design/estandares, componente Button com wrapping corrigido, ThemeSwitcher/Playground, etc. NexSignVault tem páginas Dashboard, Envelopes, Documents, Templates, Contacts, Settings, overlays, i18n e temas; settings page recente. Ambos possuem scripts de quality completos. Devem ser executados a partir do estado atual do worktree.

## 10. Impact Analysis

Afetados: showcase styles/pages, component CSS, tokens, páginas/componentes NexSignVault, estilos globais, skills/docs e testes. Correções devem preservar API/contratos e trabalho existente.

## 11. Architecture and Design

Correções visuais reutilizáveis são feitas em primitivos/estilos do Nex UI; composições específicas de produto ficam no NexSignVault. Usar tokens semânticos e componentes públicos Nex UI; validar com aplicações em execução e ferramentas de browser somente para inspeção manual (sem suítes E2E).

## 12. Alternatives Considered

Confiar apenas em pnpm quality/jsdom foi rejeitado pelo objetivo. Adicionar E2E/visual-regression suites foi rejeitado. Corrigir somente o produto sem corrigir defaults compartilhados foi rejeitado quando a causa é do Nex UI.

## 13. Technical Decisions

Usar Playwright/browser manualmente para medir overflow, dimensões, estados, screenshots; usar fake/controlled mock backend real do app; criar testes unitários/source invariants para regressões; manter temas e reduced-motion.

## 14. Implementation Strategy

Criar/validar registros; inventariar rotas/componentes; iniciar apps; inspecionar matriz de viewports/temas; triangular defeitos; corrigir no nível correto; atualizar skills/enforcement/testes; revalidar visualmente; executar quality gates; finalizar.

## 15. Atomic Commit Plan

Commits humanos (runtime proíbe Git): registros, correções Nex UI, correções NexSignVault, testes/skills/docs.

## 16. Detailed Implementation

Pendente de execução.

## 17. Affected Files and Modules

nex-ui/showcase/src/**, nex-ui/src/components/**, nex-ui/src/styles.css, nex-ui/tests/**, nex-ui/.github/skills/**, nex-sign-vault/frontend/src/** (app, modules, styles), docs/ux/**, .github/skills/**, testes, docs/implementation-plan/0086*, docs/implementation-plan/0080*, CHANGELOGs.

## 18. Public API and Contract Changes

Preservar APIs públicas; mudanças visuais devem ser compatíveis.

## 19. Dependencies

Usar dependências existentes; sem novas dependências.

## 20. Data and State Changes

Nenhuma mudança de dados/contratos.

## 21. Security Considerations

Usar dados fictícios do mock; não expor segredos; manter isolamento mock/produção.

## 22. Performance Considerations

Evitar custos de renderização/observers desnecessários; manter animações restritas.

## 23. Accessibility Considerations

Validar contraste, foco, semântica, labels, tamanhos de alvo, reduced-motion e teclado nas correções.

## 24. Internationalization Considerations

Manter ambos locales sincronizados e suportar textos longos.

## 25. Theme and UI/UX Considerations

Avaliar claro/escuro, tokens semânticos, hierarquia, densidade, espaçamento, alinhamento, tabelas, paginação, overlays e estados.

## 26. Error Handling

Registrar problemas confirmados com medições/screenshots; não mascarar com CSS global overflow hidden.

## 27. Edge Cases

Larguras muito estreitas (320), tabelas largas, textos longos, overlays abertos, transições, loading/empty/error, mobile drawer, splash.

## 28. Unit Testing Strategy

Adicionar testes unitários/source checks para correções e invariantes visuais confiáveis; sem E2E/integração.

## 29. Actual Unit Test Results

Pendente de execução.

## 30. Quality Gate Results

Pendente de execução.

## 31. Migration and Compatibility

Preservar rotas/contratos e compatibilidade de packages.

## 32. Rollback Strategy

Reverter correções visuais por componente/página independentemente.

## 33. Risks and Mitigations

Risco de correções visuais subjetivas: registrar evidências e manter tokens/standards. Risco de regressão: testes unitários/source e gates. Risco de não inspecionar tudo: matriz explícita com o que foi verificado.

## 34. Known Limitations

Validação visual manual cobre telas/estados capturados; não substitui testes de dispositivo real/leitores de tela. Sem commits/push por restrição de runtime.

## 35. Implementation Deviations

Pendente de execução.

## 36. Implementation Progress

2026-12-26: Criado plano e changelog; iniciando auditoria visual.

## 37. Related Resources

Nex UI docs/design, skills accessibility-visual-quality/design-system/motion-system, NexSignVault docs/ux e visual-quality skill, aplicações em execução.

## 38. Final Outcome

Pendente de execução.

## 39. Validation Plan

Validar registros/changelog; executar skills visuais; inspecionar Nex UI showcase e todas as páginas NexSignVault em 320/375/390/768/1024/1440/1920px e temas claro/escuro com apps reais; registrar matriz, medições e screenshots; corrigir problemas confirmados; executar `pnpm quality` nos dois repositórios e registrar resultados reais.
