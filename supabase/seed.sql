insert into dashboard_templates (id, domain, name, tags)
values
  ('sales-funnel', 'sales', 'Funil de vendas', array['vendas','funil']),
  ('sales-broker-performance', 'sales', 'Performance por corretor', array['corretor','meta']),
  ('sales-lead-origin', 'sales', 'Origem de leads', array['lead','origem']),
  ('sales-stage-conversion', 'sales', 'Conversao por etapa', array['conversao','pipeline']),
  ('sales-monthly-comparison', 'sales', 'Comparativo mensal de vendas', array['mensal','comparativo']),
  ('sales-team-goals', 'sales', 'Metas por equipe', array['meta','equipe']),
  ('sales-ranking', 'sales', 'Ranking de desempenho', array['ranking','desempenho']),
  ('real-estate-shift', 'real-estate', 'Dashboard de plantao', array['plantao','imobiliario']),
  ('real-estate-development', 'real-estate', 'Dashboard de empreendimento', array['empreendimento']),
  ('real-estate-visits', 'real-estate', 'Dashboard de visitas', array['visitas']),
  ('real-estate-proposals', 'real-estate', 'Dashboard de propostas', array['propostas']),
  ('real-estate-closures', 'real-estate', 'Dashboard de fechamento', array['fechamento']),
  ('real-estate-broker-portfolio', 'real-estate', 'Carteira de corretores', array['carteira','corretores']),
  ('real-estate-executive', 'real-estate', 'Executivo imobiliario', array['executivo']),
  ('finance-in-out', 'finance', 'Entradas e saidas', array['financeiro','caixa']),
  ('finance-cashflow', 'finance', 'Fluxo de caixa mensal', array['fluxo','mensal']),
  ('finance-result-period', 'finance', 'Resultado por periodo', array['resultado']),
  ('finance-receivables', 'finance', 'Recebimentos e inadimplencia', array['recebimentos']),
  ('finance-executive', 'finance', 'Executivo financeiro', array['executivo','financeiro']),
  ('management-executive', 'management', 'Executivo geral', array['gestao']),
  ('management-operations', 'management', 'Operacional resumido', array['operacional'])
on conflict (id) do nothing;
