-- Editions 1-4 were published under the "Newsletter" name before the series
-- was renamed; the numbering is continuous with the Weekly editions (5+),
-- so only the label changes.
update weeklies
set title_en = replace(title_en, 'SPARC Newsletter — No. ', 'SPARC Weekly — Edition '),
    title_tr = replace(title_tr, 'SPARC Bülteni — ', 'SPARC Haftalık — ')
where title_en like 'SPARC Newsletter — No. %';
