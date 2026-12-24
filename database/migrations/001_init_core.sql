-- =====================================================================
-- DevRoute · 001_init_core.sql
-- Núcleo: roles, usuarios (vinculados a Supabase Auth), áreas de
-- conocimiento y áreas de docentes. Incluye RLS base.
--
-- Pendiente para 002_cuestionarios.sql (y posteriores):
--   competencias (¿singular o plural?), tipos_cuestionarios, preguntas,
--   opciones_respuesta, perfiles_ocupacionales, perfiles_competencias
--   (peso w: TODO), rutas_aprendizaje (esquema JSON: TODO), rutas_perfiles,
--   rutas_areas, resultados_cuestionarios (formato reporte_ia: TODO),
--   respuestas_usuarios (valor_opcion/puntaje: TODO), rutas_usuarios
--   (id_resultado nullable).
-- =====================================================================

-- ---------- ROLES ----------
create table if not exists public.roles (
                                            id_rol  smallint primary key,
                                            nombre  text not null unique
);

insert into public.roles (id_rol, nombre) values
                                              (1, 'Estudiante'),
                                              (2, 'Docente'),
                                              (3, 'Administrador')
    on conflict (id_rol) do nothing;

-- ---------- USUARIOS ----------
-- La contraseña (hash) vive en auth.users (RNF-02); aquí no se guarda.
-- No hay borrado: se deshabilita con activo = false (RNF-18).
create table if not exists public.usuarios (
                                               id_usuario          uuid primary key references auth.users (id) on delete restrict,
    nombre              text not null,
    correo              text not null unique,
    id_rol              smallint not null references public.roles (id_rol),
    activo              boolean not null default true,
    fecha_consentimiento timestamptz,   -- Ley 1581/2012 (RNF-04); null si no aplica (cuentas creadas por el admin)
    fecha_creacion      timestamptz not null default now()
    );

-- ---------- ÁREAS DE CONOCIMIENTO ----------
-- TODO: confirmar columnas exactas con el diagrama relacional.
create table if not exists public.areas_conocimiento (
                                                         id_area_conocimiento integer generated always as identity primary key,
                                                         nombre               text not null unique
);

-- ---------- ÁREAS DE DOCENTES ----------
-- TODO: validar que id_usuario sea un usuario con rol Docente
-- (por ahora lo controlará el backend al crear docentes).
create table if not exists public.areas_docentes (
                                                     id_usuario           uuid    not null references public.usuarios (id_usuario),
    id_area_conocimiento integer not null references public.areas_conocimiento (id_area_conocimiento),
    primary key (id_usuario, id_area_conocimiento)
    );

-- =====================================================================
-- TRIGGER: crear la fila en public.usuarios al registrarse en Auth
-- - Autorregistro (sin app_metadata.rol): solo @uts.edu.co, con
--   consentimiento; rol Estudiante (RF-01..RF-04).
-- - Cuentas creadas por el administrador desde el servidor: rol en
--   raw_app_meta_data (el cliente NO puede modificar app_metadata).
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
v_rol_nombre   text    := new.raw_app_meta_data ->> 'rol';
  v_autoregistro boolean := (new.raw_app_meta_data ->> 'rol') is null;
  v_nombre       text    := nullif(trim(coalesce(new.raw_user_meta_data ->> 'nombre', '')), '');
  v_consiente    boolean := coalesce((new.raw_user_meta_data ->> 'consentimiento')::boolean, false);
  v_id_rol       smallint;
begin
  if v_nombre is null then
    raise exception 'El nombre es obligatorio';
end if;

  if v_autoregistro then
    if lower(new.email) not like '%@uts.edu.co' then
      raise exception 'Solo se permiten correos @uts.edu.co';
end if;
    if not v_consiente then
      raise exception 'Debes aceptar el tratamiento de datos personales';
end if;
    v_rol_nombre := 'Estudiante';
end if;

select id_rol into v_id_rol from public.roles where nombre = v_rol_nombre;
if v_id_rol is null then
    raise exception 'Rol no válido: %', v_rol_nombre;
end if;

insert into public.usuarios (id_usuario, nombre, correo, id_rol, fecha_consentimiento)
values (
           new.id, v_nombre, lower(new.email), v_id_rol,
           case when v_autoregistro then now() else null end
       );

return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- =====================================================================
-- RLS (RNF-03, RNF-06)
-- =====================================================================
create or replace function public.rol_actual()
returns text
language sql
stable
security definer
set search_path = ''
as $$
select r.nombre
from public.usuarios u
         join public.roles r on r.id_rol = u.id_rol
where u.id_usuario = auth.uid() and u.activo
    $$;

revoke all on function public.rol_actual() from public, anon;
grant execute on function public.rol_actual() to authenticated;

alter table public.roles              enable row level security;
alter table public.usuarios           enable row level security;
alter table public.areas_conocimiento enable row level security;
alter table public.areas_docentes     enable row level security;

revoke all on public.roles, public.usuarios,
    public.areas_conocimiento, public.areas_docentes from anon;
grant select on public.roles, public.usuarios,
    public.areas_conocimiento, public.areas_docentes to authenticated;
grant update on public.usuarios to authenticated;
grant insert, update, delete on public.areas_conocimiento, public.areas_docentes to authenticated;
-- Sin DELETE sobre usuarios para nadie (RNF-18).

-- roles
create policy roles_select on public.roles
  for select to authenticated using (true);

-- usuarios
create policy usuarios_select_propio on public.usuarios
  for select to authenticated
                 using (id_usuario = (select auth.uid()));

create policy usuarios_select_admin on public.usuarios
  for select to authenticated
                 using ((select public.rol_actual()) = 'Administrador');

create policy usuarios_update_admin on public.usuarios
  for update to authenticated
                 using      ((select public.rol_actual()) = 'Administrador')
      with check ((select public.rol_actual()) = 'Administrador');

-- areas_conocimiento
create policy areas_select on public.areas_conocimiento
  for select to authenticated using (true);

create policy areas_insert_admin on public.areas_conocimiento
  for insert to authenticated
  with check ((select public.rol_actual()) = 'Administrador');

create policy areas_update_admin on public.areas_conocimiento
  for update to authenticated
                        using      ((select public.rol_actual()) = 'Administrador')
      with check ((select public.rol_actual()) = 'Administrador');

-- areas_docentes
create policy areas_docentes_select on public.areas_docentes
  for select to authenticated
                 using (id_usuario = (select auth.uid())
                 or (select public.rol_actual()) = 'Administrador');

create policy areas_docentes_admin_insert on public.areas_docentes
  for insert to authenticated
  with check ((select public.rol_actual()) = 'Administrador');

create policy areas_docentes_admin_update on public.areas_docentes
  for update to authenticated
                        using      ((select public.rol_actual()) = 'Administrador')
      with check ((select public.rol_actual()) = 'Administrador');

create policy areas_docentes_admin_delete on public.areas_docentes
  for delete to authenticated
  using ((select public.rol_actual()) = 'Administrador');