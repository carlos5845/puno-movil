-- ============================================================================
-- PunoMóvil — Datos semilla referenciales de demostración (equivalente a src/data/seed.ts)
-- AVISO: Empresas, conductores, vehículos y eventos son ficticios (demo).
-- ============================================================================

insert into public.cities (id, slug, name, lat, lng) values
  ('city-puno', 'puno', 'Puno', -15.8402, -70.0219),
  ('city-juliaca', 'juliaca', 'Juliaca', -15.4997, -70.1333),
  ('city-ilave', 'ilave', 'Ilave', -16.0866, -69.6386),
  ('city-desaguadero', 'desaguadero', 'Desaguadero', -16.5656, -69.0419)
on conflict (id) do nothing;

insert into public.companies (id, slug, name, city_slug, phone) values
  ('comp-titikaka-express', 'titikaka-express', 'Transportes Titikaka Express S.A. (Demo)', 'puno', '+51 951 001 100'),
  ('comp-altiplano-sur', 'consorcio-altiplano-sur', 'Consorcio Altiplano Sur S.R.L. (Demo)', 'juliaca', '+51 951 002 200'),
  ('comp-cordillera-real', 'expreso-cordillera-real', 'Expreso Cordillera Real E.I.R.L. (Demo)', 'puno', '+51 951 003 300'),
  ('comp-flota-totora', 'flota-lacustre-totora', 'Flota Lacustre Totora Azul S.A. (Demo)', 'puno', '+51 951 004 400')
on conflict (id) do nothing;

insert into public.routes (id, slug, code, name, city_slug, company_id, type, color, fare, path, frequency_min, schedule) values
  ('route-pun-l12', 'linea-12', 'L12', 'Línea 12: Salcedo – Plaza de Armas – UNA Puno', 'puno', 'comp-titikaka-express', 'urbano', '#0E7490', 1.50,
   '[[-69.9985,-15.8692],[-70.0042,-15.8635],[-70.0108,-15.8561],[-70.0159,-15.8484],[-70.0205,-15.8432],[-70.0219,-15.8402],[-70.0201,-15.8358],[-70.0182,-15.8304],[-70.0168,-15.8261],[-70.0161,-15.8241]]'::jsonb,
   6, '05:30 – 22:00'),
  ('route-pun-l04', 'linea-04', 'L04', 'Línea 04: Alto Puno – Mercado Laykakota – Terminal', 'puno', 'comp-titikaka-express', 'urbano', '#0284C7', 1.50,
   '[[-70.0365,-15.8124],[-70.0334,-15.8186],[-70.0298,-15.8251],[-70.0264,-15.8318],[-70.0238,-15.8372],[-70.0221,-15.8419],[-70.0196,-15.8458],[-70.0172,-15.8479],[-70.0159,-15.8484]]'::jsonb,
   8, '05:45 – 21:30'),
  ('route-pun-l18', 'linea-18', 'L18', 'Línea 18: Jayllihuaya – Av. Costanera – Bellavista', 'puno', 'comp-cordillera-real', 'urbano', '#0D9488', 1.50,
   '[[-69.9854,-15.8842],[-69.9921,-15.8775],[-69.9992,-15.8698],[-70.0061,-15.8612],[-70.0114,-15.8529],[-70.0143,-15.8461],[-70.0155,-15.8398],[-70.0178,-15.8354],[-70.0201,-15.8358]]'::jsonb,
   10, '06:00 – 21:00'),
  ('route-jul-l07', 'linea-07', 'L07', 'Línea 07: Aeropuerto Inca Manco Cápac – Plaza de Armas – Túpac Amaru', 'juliaca', 'comp-altiplano-sur', 'urbano', '#D97706', 1.50,
   '[[-70.1582,-15.4671],[-70.1518,-15.4754],[-70.1456,-15.4839],[-70.1398,-15.4912],[-70.1359,-15.4961],[-70.1333,-15.4997],[-70.1294,-15.5038],[-70.1258,-15.5069],[-70.1229,-15.5094]]'::jsonb,
   5, '05:00 – 22:30'),
  ('route-jul-l21', 'linea-21', 'L21', 'Línea 21: Salida Cusco – Av. Circunvalación – Salida Puno', 'juliaca', 'comp-altiplano-sur', 'urbano', '#EA580C', 1.50,
   '[[-70.1489,-15.4792],[-70.1442,-15.4875],[-70.1411,-15.4954],[-70.1385,-15.5021],[-70.1347,-15.5082],[-70.1299,-15.5135],[-70.1246,-15.5189],[-70.1198,-15.5248]]'::jsonb,
   7, '05:30 – 22:00'),
  ('route-int-pj', 'interurbano-puno-juliaca', 'INT-PJ', 'Corredor Interurbano Puno – Paucarcolla – Juliaca', 'puno', 'comp-cordillera-real', 'interurbano', '#2563EB', 5.00,
   '[[-70.0159,-15.8484],[-70.0281,-15.8211],[-70.0445,-15.7862],[-70.0568,-15.7445],[-70.0734,-15.7012],[-70.0882,-15.6548],[-70.1011,-15.6054],[-70.1128,-15.5612],[-70.1219,-15.5284],[-70.1299,-15.5135]]'::jsonb,
   12, '04:30 – 21:30'),
  ('route-prv-pd', 'interprovincial-puno-desaguadero', 'PRV-PD', 'Ruta Interprovincial Puno – Ilave – Juli – Desaguadero', 'desaguadero', 'comp-cordillera-real', 'interprovincial', '#7C3AED', 15.00,
   '[[-70.0159,-15.8484],[-69.9542,-15.8935],[-69.8884,-15.9252],[-69.8112,-15.9684],[-69.7265,-16.0289],[-69.6386,-16.0866],[-69.5321,-16.1512],[-69.4598,-16.2145],[-69.2912,-16.3198],[-69.1645,-16.4412],[-69.0419,-16.5656]]'::jsonb,
   25, '05:00 – 20:00'),
  ('route-lac-uros', 'lacustre-muelle-uros', 'LAC-01', 'Servicio Lacustre: Muelle de Puno – Islas Flotantes de los Uros', 'puno', 'comp-flota-totora', 'lacustre', '#0891B2', 10.00,
   '[[-70.0148,-15.8396],[-70.0085,-15.8371],[-70.0012,-15.8342],[-69.9936,-15.8308],[-69.9854,-15.8275],[-69.9781,-15.8244],[-69.9722,-15.8219],[-69.9695,-15.8198]]'::jsonb,
   20, '06:30 – 17:30')
on conflict (id) do nothing;

insert into public.stops (id, route_id, name, lat, lng, stop_order) values
  ('stp-l12-1', 'route-pun-l12', 'Óvalo Salcedo', -15.8692, -69.9985, 1),
  ('stp-l12-2', 'route-pun-l12', 'Terminal Terrestre de Puno', -15.8484, -70.0159, 2),
  ('stp-l12-3', 'route-pun-l12', 'Jr. Lima / Parque Pino', -15.8432, -70.0205, 3),
  ('stp-l12-4', 'route-pun-l12', 'Plaza de Armas de Puno', -15.8402, -70.0219, 4),
  ('stp-l12-5', 'route-pun-l12', 'Mercado Bellavista', -15.8358, -70.0201, 5),
  ('stp-l12-6', 'route-pun-l12', 'Ciudad Universitaria UNA Puno', -15.8241, -70.0161, 6),
  ('stp-l04-1', 'route-pun-l04', 'Plaza Alto Puno', -15.8124, -70.0365, 1),
  ('stp-l04-2', 'route-pun-l04', 'Av. Panamericana Norte', -15.8251, -70.0298, 2),
  ('stp-l04-3', 'route-pun-l04', 'Mercado Central de Puno', -15.8372, -70.0238, 3),
  ('stp-l04-4', 'route-pun-l04', 'Mercado Laykakota', -15.8458, -70.0196, 4),
  ('stp-l04-5', 'route-pun-l04', 'Terminal Terrestre de Puno', -15.8484, -70.0159, 5),
  ('stp-l18-1', 'route-pun-l18', 'Centro Poblado Jayllihuaya', -15.8842, -69.9854, 1),
  ('stp-l18-2', 'route-pun-l18', 'SENATI Salcedo', -15.8698, -69.9992, 2),
  ('stp-l18-3', 'route-pun-l18', 'Av. Costanera Sur', -15.8529, -70.0114, 3),
  ('stp-l18-4', 'route-pun-l18', 'Puerto Muelle / Bahía', -15.8398, -70.0155, 4),
  ('stp-l18-5', 'route-pun-l18', 'Mercado Bellavista', -15.8358, -70.0201, 5),
  ('stp-l07-1', 'route-jul-l07', 'Aeropuerto Inca Manco Cápac', -15.4671, -70.1582, 1),
  ('stp-l07-2', 'route-jul-l07', 'Av. Independencia', -15.4839, -70.1456, 2),
  ('stp-l07-3', 'route-jul-l07', 'Plaza de Armas de Juliaca', -15.4997, -70.1333, 3),
  ('stp-l07-4', 'route-jul-l07', 'Jr. Jáuregui / Estación', -15.5038, -70.1294, 4),
  ('stp-l07-5', 'route-jul-l07', 'Mercado Túpac Amaru', -15.5094, -70.1229, 5),
  ('stp-l21-1', 'route-jul-l21', 'Óvalo Salida Cusco', -15.4792, -70.1489, 1),
  ('stp-l21-2', 'route-jul-l21', 'Hospital Carlos Monge Medrano', -15.4954, -70.1411, 2),
  ('stp-l21-3', 'route-jul-l21', 'Av. Circunvalación Oeste', -15.5082, -70.1347, 3),
  ('stp-l21-4', 'route-jul-l21', 'Terminal Terrestre de Juliaca', -15.5135, -70.1299, 4),
  ('stp-l21-5', 'route-jul-l21', 'Salida a Puno / Taparachi', -15.5248, -70.1198, 5),
  ('stp-pj-1', 'route-int-pj', 'Terminal Terrestre de Puno', -15.8484, -70.0159, 1),
  ('stp-pj-2', 'route-int-pj', 'Paradero Alto Puno', -15.8211, -70.0281, 2),
  ('stp-pj-3', 'route-int-pj', 'Plaza de Paucarcolla', -15.7445, -70.0568, 3),
  ('stp-pj-4', 'route-int-pj', 'Desvío Caracoto', -15.5612, -70.1128, 4),
  ('stp-pj-5', 'route-int-pj', 'Terminal Terrestre de Juliaca', -15.5135, -70.1299, 5),
  ('stp-pd-1', 'route-prv-pd', 'Terminal Terrestre de Puno', -15.8484, -70.0159, 1),
  ('stp-pd-2', 'route-prv-pd', 'Plaza de Chucuito', -15.8935, -69.9542, 2),
  ('stp-pd-3', 'route-prv-pd', 'Terminal de Ilave', -16.0866, -69.6386, 3),
  ('stp-pd-4', 'route-prv-pd', 'Paradero Juli', -16.2145, -69.4598, 4),
  ('stp-pd-5', 'route-prv-pd', 'Terminal Fronterizo Desaguadero', -16.5656, -69.0419, 5),
  ('stp-lac-1', 'route-lac-uros', 'Puerto Muelle de Puno', -15.8396, -70.0148, 1),
  ('stp-lac-2', 'route-lac-uros', 'Canal de Totora Interior', -15.8342, -70.0012, 2),
  ('stp-lac-3', 'route-lac-uros', 'Control Reserva Nacional Titicaca', -15.8275, -69.9854, 3),
  ('stp-lac-4', 'route-lac-uros', 'Islas Flotantes de los Uros', -15.8198, -69.9695, 4)
on conflict (id) do nothing;

insert into public.drivers (id, name, company_id, license_number) values
  ('drv-01', 'Edwin Quispe Mamani', 'comp-titikaka-express', 'Q-42108912'),
  ('drv-02', 'Maribel Condori Apaza', 'comp-titikaka-express', 'Q-43551209'),
  ('drv-03', 'Wilber Choquehuanca Flores', 'comp-titikaka-express', 'Q-40998731'),
  ('drv-04', 'Néstor Ticona Paredes', 'comp-cordillera-real', 'Q-41220345'),
  ('drv-05', 'Rogelio Pacori Llanos', 'comp-altiplano-sur', 'Q-44890122'),
  ('drv-06', 'Sonia Huanca Calsina', 'comp-altiplano-sur', 'Q-45671234'),
  ('drv-07', 'Hernán Vilca Ccama', 'comp-titikaka-express', 'Q-39887412'),
  ('drv-08', 'Percy Cutipa Mendoza', 'comp-altiplano-sur', 'Q-42771904'),
  ('drv-09', 'Lidia Yanqui Coaquira', 'comp-cordillera-real', 'Q-46112398'),
  ('drv-10', 'Fredy Calisaya Ramos', 'comp-cordillera-real', 'Q-40125678'),
  ('drv-11', 'Julio Suaña Coyla', 'comp-flota-totora', 'M-88210455'),
  ('drv-12', 'Dante Lujano Quispe', 'comp-flota-totora', 'M-88210912')
on conflict (id) do nothing;

insert into public.vehicles (id, code, plate, route_id, company_id, driver_id, capacity) values
  ('veh-pun-l12-034', 'PUN-L12-034', 'Z1A-934', 'route-pun-l12', 'comp-titikaka-express', 'drv-07', 20),
  ('veh-pun-l12-041', 'PUN-L12-041', 'Z2B-412', 'route-pun-l12', 'comp-titikaka-express', 'drv-01', 20),
  ('veh-pun-l04-015', 'PUN-L04-015', 'Z3C-715', 'route-pun-l04', 'comp-titikaka-express', 'drv-02', 18),
  ('veh-pun-l04-022', 'PUN-L04-022', 'Z1D-228', 'route-pun-l04', 'comp-titikaka-express', 'drv-03', 18),
  ('veh-pun-l18-009', 'PUN-L18-009', 'Z4E-809', 'route-pun-l18', 'comp-cordillera-real', 'drv-04', 22),
  ('veh-jul-l07-102', 'JUL-L07-102', 'Z5F-102', 'route-jul-l07', 'comp-altiplano-sur', 'drv-05', 16),
  ('veh-jul-l07-118', 'JUL-L07-118', 'Z5F-118', 'route-jul-l07', 'comp-altiplano-sur', 'drv-06', 16),
  ('veh-jul-l21-205', 'JUL-L21-205', 'Z6G-205', 'route-jul-l21', 'comp-altiplano-sur', 'drv-08', 20),
  ('veh-int-pj-301', 'PUN-INT-301', 'Z7H-301', 'route-int-pj', 'comp-cordillera-real', 'drv-09', 32),
  ('veh-prv-pd-405', 'DES-PRV-405', 'Z8J-405', 'route-prv-pd', 'comp-cordillera-real', 'drv-10', 42),
  ('veh-lac-01-011', 'PUN-LAC-011', 'PT-10411', 'route-lac-uros', 'comp-flota-totora', 'drv-11', 28),
  ('veh-lac-01-019', 'PUN-LAC-019', 'PT-10419', 'route-lac-uros', 'comp-flota-totora', 'drv-12', 28)
on conflict (id) do nothing;

insert into public.ratings (id, vehicle_id, driver_id, stars, comment, created_at) values
  ('rat-01', 'veh-pun-l12-034', 'drv-07', 5, 'Puntual y respetó el paradero de la UNA.', now() - interval '2 hours'),
  ('rat-02', 'veh-pun-l12-034', 'drv-07', 4, 'Buen trato, unidad limpia.', now() - interval '7 hours'),
  ('rat-03', 'veh-pun-l12-041', 'drv-01', 2, 'Frenó muy brusco cerca de Parque Pino.', now() - interval '5 hours'),
  ('rat-04', 'veh-pun-l12-041', 'drv-01', 3, 'Demoró demasiado en el Terminal.', now() - interval '14 hours'),
  ('rat-05', 'veh-pun-l04-015', 'drv-02', 5, 'Excelente conductora, cobró pasaje exacto.', now() - interval '3 hours'),
  ('rat-06', 'veh-pun-l04-015', 'drv-02', 5, 'Muy amable con adultos mayores.', now() - interval '19 hours'),
  ('rat-07', 'veh-pun-l04-022', 'drv-03', 2, 'No quiso respetar medio pasaje universitario.', now() - interval '9 hours'),
  ('rat-08', 'veh-pun-l18-009', 'drv-04', 4, 'Viaje tranquilo por Costanera.', now() - interval '11 hours'),
  ('rat-09', 'veh-pun-l18-009', 'drv-04', 3, 'Un poco lleno en hora punta.', now() - interval '26 hours'),
  ('rat-10', 'veh-jul-l07-102', 'drv-05', 1, 'Manejaba a exceso de velocidad por Av. Independencia.', now() - interval '4 hours'),
  ('rat-11', 'veh-jul-l07-102', 'drv-05', 2, 'Música a volumen muy alto.', now() - interval '21 hours'),
  ('rat-12', 'veh-jul-l07-118', 'drv-06', 5, 'Salió puntual del aeropuerto.', now() - interval '6 hours'),
  ('rat-13', 'veh-jul-l07-118', 'drv-06', 4, 'Unidad ordenada y sin sobrecarga.', now() - interval '30 hours'),
  ('rat-14', 'veh-jul-l21-205', 'drv-08', 3, 'Regular, se desvió dos cuadras.', now() - interval '12 hours'),
  ('rat-15', 'veh-jul-l21-205', 'drv-08', 4, 'Buen servicio hasta Taparachi.', now() - interval '38 hours'),
  ('rat-16', 'veh-int-pj-301', 'drv-09', 5, 'Viaje rápido y seguro a Juliaca.', now() - interval '8 hours'),
  ('rat-17', 'veh-int-pj-301', 'drv-09', 4, 'Asientos cómodos y cinturón operativo.', now() - interval '28 hours'),
  ('rat-18', 'veh-prv-pd-405', 'drv-10', 4, 'Llegó a hora a Ilave y Desaguadero.', now() - interval '15 hours'),
  ('rat-19', 'veh-prv-pd-405', 'drv-10', 2, 'Cobró recargo extra por equipaje pequeño.', now() - interval '44 hours'),
  ('rat-20', 'veh-lac-01-011', 'drv-11', 5, 'Chalecos salvavidas para todos los pasajeros.', now() - interval '10 hours'),
  ('rat-21', 'veh-lac-01-011', 'drv-11', 5, 'Excelente explicación durante el cruce a Uros.', now() - interval '34 hours'),
  ('rat-22', 'veh-lac-01-019', 'drv-12', 4, 'Embarque ordenado en el muelle.', now() - interval '17 hours'),
  ('rat-23', 'veh-pun-l12-034', 'drv-07', 5, 'Siempre atento en los paraderos.', now() - interval '49 hours'),
  ('rat-24', 'veh-jul-l07-102', 'drv-05', 2, 'No entregó boleto al cobrar.', now() - interval '58 hours'),
  ('rat-25', 'veh-int-pj-301', 'drv-09', 5, 'Muy buena atención en todo el trayecto.', now() - interval '65 hours')
on conflict (id) do nothing;

insert into public.passenger_reports (id, vehicle_id, driver_id, category, severity, description, status, ai, created_at) values
  ('rep-01', 'veh-pun-l04-022', 'drv-03', 'cobro_indebido', 'media', 'Cobró S/ 2.00 a estudiantes universitarios mostrando carné vigente.', 'pendiente', '{"category":"cobro_indebido","severity":"media","suggestedAction":"Verificar tarifario oficial y emitir llamada de atención a la unidad PUN-L04-022.","confidence":0.94}'::jsonb, now() - interval '90 minutes'),
  ('rep-02', 'veh-jul-l07-102', 'drv-05', 'conduccion_peligrosa', 'critica', 'Rebasó por la derecha y cruzó luz roja en Av. Independencia con pasajeros de pie.', 'en_atencion', '{"category":"conduccion_peligrosa","severity":"critica","suggestedAction":"Suspensión preventiva y citación inmediata al conductor ante la empresa y municipalidad.","confidence":0.97}'::jsonb, now() - interval '3 hours'),
  ('rep-03', 'veh-pun-l12-041', 'drv-01', 'maltrato', 'alta', 'El cobrador gritó a una señora mayor por demorar al bajar en Mercado Bellavista.', 'pendiente', null, now() - interval '5 hours'),
  ('rep-04', 'veh-jul-l21-205', 'drv-08', 'incumplimiento_ruta', 'media', 'Se dio la vuelta antes de llegar al paradero de Taparachi y dejó a todos en Circunvalación.', 'en_atencion', null, now() - interval '8 hours'),
  ('rep-05', 'veh-prv-pd-405', 'drv-10', 'cobro_indebido', 'alta', 'Subió el pasaje a S/ 22 sin aviso previo alegando tráfico en Ilave.', 'pendiente', null, now() - interval '11 hours'),
  ('rep-06', 'veh-pun-l18-009', 'drv-04', 'incumplimiento_ruta', 'baja', 'No se detuvo en el paradero de SENATI Salcedo pese a tener asientos libres.', 'resuelto', null, now() - interval '16 hours'),
  ('rep-07', 'veh-jul-l07-102', 'drv-05', 'acoso', 'critica', 'Pasajera reportó comentarios inapropiados y falta de intervención del conductor.', 'en_atencion', '{"category":"acoso","severity":"critica","suggestedAction":"Activar protocolo de atención prioritaria y derivar a comisaría / CEM local.","confidence":0.96}'::jsonb, now() - interval '18 hours'),
  ('rep-08', 'veh-pun-l12-034', 'drv-07', 'otro', 'baja', 'Ventana trasera trabada, no se podía abrir pese al calor del mediodía.', 'resuelto', null, now() - interval '22 hours'),
  ('rep-09', 'veh-pun-l04-022', 'drv-03', 'maltrato', 'media', 'Trato descortés al pedir vuelto de billete de S/ 10.', 'pendiente', null, now() - interval '27 hours'),
  ('rep-10', 'veh-int-pj-301', 'drv-09', 'conduccion_peligrosa', 'alta', 'Adelantamiento en curva cerca de Paucarcolla con lluvia ligera.', 'resuelto', null, now() - interval '33 hours'),
  ('rep-11', 'veh-lac-01-019', 'drv-12', 'otro', 'media', 'Faltaban dos chalecos salvavidas para niños en la lancha.', 'resuelto', null, now() - interval '39 hours'),
  ('rep-12', 'veh-jul-l07-118', 'drv-06', 'incumplimiento_ruta', 'baja', 'Espera prolongada de 15 minutos en el paradero de salida.', 'descartado', null, now() - interval '46 hours'),
  ('rep-13', 'veh-prv-pd-405', 'drv-10', 'conduccion_peligrosa', 'alta', 'Uso del celular mientras conducía por el tramo Juli – Pomata.', 'en_atencion', null, now() - interval '52 hours'),
  ('rep-14', 'veh-pun-l12-041', 'drv-01', 'cobro_indebido', 'baja', 'No entregó boleto físico al subir en Jr. Lima.', 'resuelto', null, now() - interval '61 hours'),
  ('rep-15', 'veh-jul-l21-205', 'drv-08', 'maltrato', 'media', 'Apuró bruscamente a pasajeros al abordar en el Terminal de Juliaca.', 'pendiente', null, now() - interval '68 hours')
on conflict (id) do nothing;

insert into public.lost_items (id, vehicle_id, description, contact, status, created_at) values
  ('lost-01', 'veh-pun-l12-034', 'Mochila azul marca Porta con cuadernos de Ingeniería Civil (UNA Puno).', '951-234-890', 'encontrado', now() - interval '2 hours'),
  ('lost-02', 'veh-jul-l07-118', 'Billetera negra de cuero con DNI a nombre de Carlos M.', '950-876-543', 'en_coordinacion', now() - interval '6 hours'),
  ('lost-03', 'veh-int-pj-301', 'Celular Motorola con funda transparente olvidado en el asiento 14.', '951-443-210', 'pendiente', now() - interval '12 hours'),
  ('lost-04', 'veh-prv-pd-405', 'Bolsa tejida con documentos y cargador de laptop.', '952-119-008', 'pendiente', now() - interval '20 hours'),
  ('lost-05', 'veh-pun-l04-015', 'Lentes de medida en estuche rígido gris.', '951-778-321', 'devuelto', now() - interval '36 hours'),
  ('lost-06', 'veh-lac-01-011', 'Cámara compacta en bolsa impermeable naranja.', 'turismo.demo@ejemplo.pe', 'devuelto', now() - interval '50 hours')
on conflict (id) do nothing;

insert into public.incidents (id, vehicle_id, driver_id, route_id, type, description, lat, lng, severity, status, source, created_at) values
  ('inc-01', 'veh-prv-pd-405', 'drv-10', 'route-prv-pd', 'bloqueo', 'Bloqueo parcial de vía en el puente de Ilave por manifestación local. Tránsito restringido.', -16.0866, -69.6386, 'critica', 'en_atencion', 'conductor', now() - interval '1 hour'),
  ('inc-02', 'veh-pun-l12-034', 'drv-07', 'route-pun-l12', 'congestion', 'Congestión severa en Jr. Lima por obras de mantenimiento de veredas.', -15.8432, -70.0205, 'media', 'reportado', 'conductor', now() - interval '150 minutes'),
  ('inc-03', 'veh-jul-l07-102', 'drv-05', 'route-jul-l07', 'accidente', 'Choque menor entre mototaxi y combi en intersección Av. Independencia con Circunvalación.', -15.4892, -70.1418, 'alta', 'en_atencion', 'admin', now() - interval '4 hours'),
  ('inc-04', 'veh-int-pj-301', 'drv-09', 'route-int-pj', 'clima', 'Granizada intensa y baja visibilidad a la altura de Paucarcolla. Reducir velocidad.', -15.7445, -70.0568, 'alta', 'reportado', 'conductor', now() - interval '6 hours'),
  ('inc-05', 'veh-pun-l04-015', 'drv-02', 'route-pun-l04', 'falla_mecanica', 'Neumático averiado en subida a Alto Puno; unidad de reemplazo en camino.', -15.8215, -70.0312, 'baja', 'resuelto', 'conductor', now() - interval '12 hours'),
  ('inc-06', 'veh-lac-01-011', 'drv-11', 'route-lac-uros', 'clima', 'Vientos fuertes en bahía interior del Titicaca; zarpe demorado 15 minutos por precaución.', -15.8342, -70.0012, 'media', 'resuelto', 'admin', now() - interval '19 hours'),
  ('inc-07', 'veh-jul-l21-205', 'drv-08', 'route-jul-l21', 'bloqueo', 'Cierre temporal en salida a Puno (Taparachi) por feria semanal.', -15.5248, -70.1198, 'alta', 'reportado', 'ia', now() - interval '24 hours'),
  ('inc-08', 'veh-pun-l18-009', 'drv-04', 'route-pun-l18', 'seguridad', 'Alerta por falta de alumbrado público en paradero de Jayllihuaya.', -15.8842, -69.9854, 'media', 'en_atencion', 'admin', now() - interval '32 hours'),
  ('inc-09', null, null, 'route-int-pj', 'congestion', 'Fila de camiones en peaje Caracoto generando demora de 20 minutos.', -15.5612, -70.1128, 'baja', 'resuelto', 'conductor', now() - interval '45 hours'),
  ('inc-10', null, null, 'route-prv-pd', 'clima', 'Neblina densa en tramo Juli – Desaguadero al amanecer.', -16.3198, -69.2912, 'media', 'resuelto', 'conductor', now() - interval '62 hours')
on conflict (id) do nothing;
