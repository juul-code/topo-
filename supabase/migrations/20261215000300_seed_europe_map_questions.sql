insert into public.topo_questions(area,kind,prompt,answers,correct_index,hint,country,place,map_x,map_y,enabled)
values
('Europa','map','Waar ligt Brussel, de hoofdstad van België?','[]'::jsonb,null,'Zoek Brussel op de kaart.','België','Brussel',532.36758,126.77462,true),
('Europa','map','Waar ligt Kopenhagen, de hoofdstad van Denemarken?','[]'::jsonb,null,'Zoek Kopenhagen op de kaart.','Denemarken','Kopenhagen',551.72882,107.34358,true),
('Europa','map','Waar ligt Berlijn, de hoofdstad van Duitsland?','[]'::jsonb,null,'Zoek Berlijn op de kaart.','Duitsland','Berlijn',554.55055,120.03061,true),
('Europa','map','Waar ligt Helsinki, de hoofdstad van Finland?','[]'::jsonb,null,'Zoek Helsinki op de kaart.','Finland','Helsinki',579.10865,89.72386,true),
('Europa','map','Waar ligt Parijs, de hoofdstad van Frankrijk?','[]'::jsonb,null,'Zoek Parijs op de kaart.','Frankrijk','Parijs',527.45300,134.90406,true),
('Europa','map','Waar ligt Athene, de hoofdstad van Griekenland?','[]'::jsonb,null,'Zoek Athene op de kaart.','Griekenland','Athene',585.44706,180.18143,true),
('Europa','map','Waar ligt Rome, de hoofdstad van Italië?','[]'::jsonb,null,'Zoek Rome op de kaart.','Italië','Rome',554.55471,163.79024,true),
('Europa','map','Waar ligt Amsterdam, de hoofdstad van Nederland?','[]'::jsonb,null,'Zoek Amsterdam op de kaart.','Nederland','Amsterdam',533.57497,120.63636,true),
('Europa','map','Waar ligt Oslo, de hoofdstad van Noorwegen?','[]'::jsonb,null,'Zoek Oslo op de kaart.','Noorwegen','Oslo',546.39291,90.72234,true),
('Europa','map','Waar ligt Wenen, de hoofdstad van Oostenrijk?','[]'::jsonb,null,'Zoek Wenen op de kaart.','Oostenrijk','Wenen',563.14286,137.58209,true),
('Europa','map','Waar ligt Warschau, de hoofdstad van Polen?','[]'::jsonb,null,'Zoek Warschau op de kaart.','Polen','Warschau',573.43645,121.20172,true),
('Europa','map','Waar ligt Lissabon, de hoofdstad van Portugal?','[]'::jsonb,null,'Zoek Lissabon op de kaart.','Portugal','Lissabon',496.95243,177.06708,true),
('Europa','map','Waar ligt Moskou, de hoofdstad van Rusland?','[]'::jsonb,null,'Zoek Moskou op de kaart.','Rusland','Moskou',611.91447,107.06852,true),
('Europa','map','Waar ligt Madrid, de hoofdstad van Spanje?','[]'::jsonb,null,'Zoek Madrid op de kaart.','Spanje','Madrid',511.64358,169.92680,true),
('Europa','map','Waar ligt Ankara, de hoofdstad van Turkije?','[]'::jsonb,null,'Zoek Ankara op de kaart.','Turkije','Ankara',609.24024,171.97470,true),
('Europa','map','Waar ligt Kyiv, de hoofdstad van Oekraïne?','[]'::jsonb,null,'Zoek Kyiv op de kaart.','Oekraïne','Kyiv',597.98069,128.38995,true),
('Europa','map','Waar ligt Londen, de hoofdstad van Verenigd Koninkrijk?','[]'::jsonb,null,'Zoek Londen op de kaart.','Verenigd Koninkrijk','Londen',521.17686,124.10932,true),
('Europa','map','Waar ligt Stockholm, de hoofdstad van Zweden?','[]'::jsonb,null,'Zoek Stockholm op de kaart.','Zweden','Stockholm',563.54103,93.00138,true),
('Europa','map','Waar ligt Bern, de hoofdstad van Zwitserland?','[]'::jsonb,null,'Zoek Bern op de kaart.','Zwitserland','Bern',540.60563,142.77335,true)
on conflict do nothing;
