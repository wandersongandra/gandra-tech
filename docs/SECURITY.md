# Política de Segurança

A segurança deste projeto deve ser tratada de forma responsável e privada.

## Relato de vulnerabilidades

Não publique credenciais, tokens, dados pessoais, detalhes de exploração ou vulnerabilidades ainda não corrigidas em issues públicas.

Ao identificar uma possível falha de segurança, utilize um canal privado de contato com o mantenedor indicado no perfil do GitHub e informe, sempre que possível:

- componente ou versão afetada;
- descrição objetiva do problema;
- passos mínimos para reprodução;
- impacto potencial;
- evidências sem dados sensíveis;
- sugestão de correção, quando houver.

## Prazos de resposta

- Confirmamos o recebimento do relato em até 2 dias úteis.
- Enviamos uma avaliação inicial de impacto em até 5 dias úteis.
- Falhas de severidade alta ou crítica são corrigidas ou mitigadas em até 30 dias.

## Segredos e credenciais

Credenciais reais, arquivos `.env`, tokens, chaves privadas, cookies, dumps de banco e dados de produção não devem ser versionados.

Exemplos de ambiente devem utilizar apenas placeholders claramente fictícios.

## Dependências

Dependências com vulnerabilidades de severidade alta ou crítica devem ser avaliadas antes de mudanças serem promovidas para produção.

## Hardening operacional

O estado de headers, CSP, crawlers, validação do export, limites de Cloudflare e pendências de painel está em [configuration.md](security/configuration.md). Procedimentos de contenção e rollback estão em [incident-response.md](security/incident-response.md).

## Divulgação

Praticamos divulgação coordenada. Os detalhes técnicos de uma vulnerabilidade permanecem privados até que exista correção ou mitigação adequada, por um período de até 90 dias a partir do relato, o que ocorrer primeiro.
