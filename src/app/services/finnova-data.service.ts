import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';

export type UserRole = 'Administrador' | 'Soporte TI' | 'Asesor' | 'Cliente';

export type IncidentSeverity = 'P1 - Crítico' | 'P2 - Alto' | 'P3 - Medio' | 'P4 - Bajo';
export type IncidentUrgency = 'Crítica' | 'Alta' | 'Media' | 'Baja';
export type IncidentImpact = 'Global (Toda la Plataforma)' | 'Departamental (Asesores/Cobranzas)' | 'Individual (Usuario/Cliente)';
export type IncidentEnvironment = 'Producción' | 'Staging / QA' | 'Desarrollo';
export type SlaStatus = 'Dentro de SLA' | 'En Riesgo (< 25%)' | 'SLA Vencido';
export type AssignedRoleLevel = 'Mesa de Ayuda L1' | 'Ingeniero TI L2' | 'Tech Lead / DBA L3' | 'Comité CAB' | 'Admin';

export function computeIncidentSeverity(impacto: IncidentImpact, urgencia: IncidentUrgency): {
  severidad: IncidentSeverity;
  mtta: number;
  mttr: number;
} {
  if (impacto === 'Global (Toda la Plataforma)') {
    if (urgencia === 'Crítica' || urgencia === 'Alta') {
      return { severidad: 'P1 - Crítico', mtta: 15, mttr: 2 };
    }
    if (urgencia === 'Media') {
      return { severidad: 'P2 - Alto', mtta: 30, mttr: 6 };
    }
    return { severidad: 'P3 - Medio', mtta: 120, mttr: 24 };
  }
  
  if (impacto === 'Departamental (Asesores/Cobranzas)') {
    if (urgencia === 'Crítica') {
      return { severidad: 'P1 - Crítico', mtta: 15, mttr: 2 };
    }
    if (urgencia === 'Alta') {
      return { severidad: 'P2 - Alto', mtta: 30, mttr: 6 };
    }
    if (urgencia === 'Media') {
      return { severidad: 'P3 - Medio', mtta: 120, mttr: 24 };
    }
    return { severidad: 'P4 - Bajo', mtta: 480, mttr: 72 };
  }

  // Individual (Usuario/Cliente)
  if (urgencia === 'Crítica') {
    return { severidad: 'P2 - Alto', mtta: 30, mttr: 6 };
  }
  if (urgencia === 'Alta') {
    return { severidad: 'P3 - Medio', mtta: 120, mttr: 24 };
  }
  return { severidad: 'P4 - Bajo', mtta: 480, mttr: 72 };
}

export interface SystemUser {
  id: number;
  dni: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: 'Activo' | 'Inactivo';
  createdAt: string;
}

export interface Proveedor {
  id: number;
  nombreEmpresa: string;
  tipoAlianza: string;
  contacto: string;
  comisionPct: number; // Porcentaje de comisión que el Aliado le otorga a Finnova (Brokerage)
  status: 'Activo' | 'Inactivo';
}

export interface FinancialService {
  id: number;
  title: string;
  description: string;
  precio: number;
  idProveedor?: number;
  proveedorNombre?: string;
  imageUrl: string;
  category: string;
  status: 'Activo' | 'Inactivo';
}

export interface Client {
  id: number;
  dni: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  status: 'Activo' | 'Inactivo';
  assignedAdvisorId?: number;
  assignedAdvisorName?: string;
}

export type RequestStatus = 'Nueva' | 'Pendiente' | 'En Proceso' | 'Atendida' | 'Finalizada' | 'Nula / Abandonada' | 'Pendiente de Validación de Pago' | 'Pago Rechazado';
export type PaymentStatus = 'Pendiente' | 'Pagado' | 'Rechazado';

export interface AdvisoryRequest {
  id: string;
  clientDni: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  serviceId: number;
  serviceTitle: string;
  servicePrecio?: number;
  montoPagado?: number;
  idProveedor?: number;
  proveedorNombre?: string;
  comisionAliadoPct?: number;
  montoComisionBroker?: number;
  numeroOperacionYape?: string;
  urlVoucherImagen?: string;
  estadoPago: PaymentStatus;
  date: string;
  assignedAdvisorId?: number;
  assignedAdvisorName?: string;
  status: RequestStatus;
  estadoAtencion?: string;
  notes?: string;
  advisoryNotes?: string;
  advisoryOutcome?: string;
  closureNotes?: string;
}

export type AppointmentStatus = 'Programada' | 'Realizada' | 'Cancelada';

export interface Appointment {
  id: string;
  requestId: string;
  clientId?: number;
  clientName: string;
  advisorId?: number;
  advisorName: string;
  dateTime: string;
  modality: 'Virtual' | 'Presencial';
  locationOrLink: string;
  status: AppointmentStatus;
  notes?: string;
  attentionNotes?: string;
  advisoryOutcome?: string;
}

export interface MarketingCampaign {
  id: number;
  title: string;
  message: string;
  imageUrl?: string;
  targetServiceId?: number | null;
  targetServiceName?: string;
  targetProveedorId?: number | null;
  targetProveedorName?: string;
  status: 'Activa' | 'Inactiva';
  createdAt: string;
}

export type TechnicalDimension = 'Infraestructura' | 'Aplicaciones y BD' | 'Documentación' | 'Calendario' | 'Por Clasificar' | 'N/A - Mesa de Ayuda';
export type ChangeStatus = 'Abierto' | 'En Proceso' | 'Completado' | 'Rechazado';
export type ItilChangeType = 'Estándar (CHS)' | 'Normal (CHN)' | 'Emergencia (CHE)' | 'No Aplica';
export type ChangeApplicationFlag = 'Pendiente Evaluación' | 'Si Aplica (RFC)' | 'No Aplica (Soporte Directo)';

export interface SupportChangeTicket {
  id_ticket: string;
  codigo_jira: string;
  titulo: string;
  descripcion: string;
  tipo_solicitud: 'Soporte / Mesa de Ayuda' | 'Acceso / Credenciales' | 'Requerimiento de Cambio' | 'Incidente Técnico' | string;
  solicitante_nombre: string;
  solicitante_rol: UserRole | string;
  prioridad: 'Baja' | 'Media' | 'Alta' | 'Crítica';
  aplica_cambio: ChangeApplicationFlag;
  dimension_tecnica: TechnicalDimension;
  tipo_cambio_itil: ItilChangeType;
  estado: ChangeStatus;
  componente_afectado: string;
  ventana_calendarizacion: string;
  doc_pase_referencia: string;
  plan_rollback: string;
  resolucion_tecnica: string;
  fecha_registro?: string;

  // SEMANA 14: GESTIÓN PROFESIONAL DE INCIDENTES & SLA
  severidad_sla?: IncidentSeverity;
  urgencia?: IncidentUrgency;
  impacto?: IncidentImpact;
  codigo_error?: string;
  entorno?: IncidentEnvironment;
  pasos_reproducir?: string;
  stack_trace_logs?: string;
  solucion_temporal_workaround?: string;
  mtta_sla_min?: number;
  mttr_sla_horas?: number;
  cumplimiento_sla?: SlaStatus;
  asignado_a_rol?: AssignedRoleLevel;
  atendido_por?: string;
  aprobado_por?: string;
  rca_causa_raiz?: string;

  // FEEDBACK S14 -> BASE DE CONOCIMIENTO DE INCIDENCIAS (KEDB / KB)
  kb_id?: string;
  sintoma_detectado?: string;
  diagnostico_tecnico?: string;
  acciones_aplicadas?: string[];
  comandos_ejecutados?: string;
  archivos_modificados?: string;
  validacion_post_cierre?: string;
  lecciones_aprendidas?: string;
  tiempo_mtta_real_min?: number;
  tiempo_mttr_real_horas?: number;
  etiquetas_kb?: string[];
  publicado_kb?: boolean;
  veces_reutilizada?: number;
  fecha_cierre?: string;
  evento_origen_id?: string;
}

export interface DimensionMetricsRow {
  dimension: 'Infraestructura' | 'Aplicaciones y BD' | 'Documentación' | 'Calendario';
  abiertos: number;
  en_proceso: number;
  completados: number;
  total: number;
  porcentaje_completado: number;
}

@Injectable({
  providedIn: 'root'
})
export class FinnovaDataService {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);

  private activeRoleSubject = new BehaviorSubject<UserRole>(this.authService.getUserRole());
  public activeRole$: Observable<UserRole> = this.activeRoleSubject.asObservable();

  get activeRole(): UserRole {
    return this.activeRoleSubject.value;
  }

  setRole(role: UserRole) {
    this.activeRoleSubject.next(role);
  }

  // 1. USUARIOS
  private usersSubject = new BehaviorSubject<SystemUser[]>([]);
  public users$: Observable<SystemUser[]> = this.usersSubject.asObservable();

  // 2. PROVEEDORES
  private proveedoresSubject = new BehaviorSubject<Proveedor[]>([]);
  public proveedores$: Observable<Proveedor[]> = this.proveedoresSubject.asObservable();

  // 3. SERVICIOS
  private servicesSubject = new BehaviorSubject<FinancialService[]>([]);
  public services$: Observable<FinancialService[]> = this.servicesSubject.asObservable();

  // 4. CLIENTES
  private clientsSubject = new BehaviorSubject<Client[]>([]);
  public clients$: Observable<Client[]> = combineLatest([
    this.clientsSubject.asObservable(),
    this.activeRole$,
    this.authService.currentUser$
  ]).pipe(
    map(([clients, role, currentUser]) => {
      if (role === 'Administrador' || role === 'Soporte TI') return clients;
      if (role === 'Asesor') {
        const userId = currentUser?.id_usuario;
        const userName = currentUser?.nombre_completo?.toLowerCase();
        return clients.filter(c => {
          if (userId && c.assignedAdvisorId === userId) return true;
          if (userName && c.assignedAdvisorName && c.assignedAdvisorName.toLowerCase().includes(userName.split(' ')[0])) return true;
          if (!userId && !userName && (c.assignedAdvisorId === 2 || c.assignedAdvisorName?.includes('Juan'))) return true;
          return false;
        });
      }
      if (role === 'Cliente') {
        const userDni = currentUser?.dni;
        const userEmail = currentUser?.correo_electronico?.toLowerCase();
        return clients.filter(c => {
          if (userDni && c.dni === userDni) return true;
          if (userEmail && c.email?.toLowerCase() === userEmail) return true;
          if (!userDni && !userEmail && (c.dni === '72345678' || c.name?.includes('María'))) return true;
          return false;
        });
      }
      return clients;
    })
  );

  // 5. SOLICITUDES
  private requestsSubject = new BehaviorSubject<AdvisoryRequest[]>([]);
  public requests$: Observable<AdvisoryRequest[]> = combineLatest([
    this.requestsSubject.asObservable(),
    this.activeRole$,
    this.authService.currentUser$
  ]).pipe(
    map(([requests, role, currentUser]) => {
      if (role === 'Administrador' || role === 'Soporte TI') return requests;
      if (role === 'Asesor') {
        const userId = currentUser?.id_usuario;
        const userName = currentUser?.nombre_completo?.toLowerCase();
        return requests.filter(r => {
          if (userId && r.assignedAdvisorId === userId) return true;
          if (userName && r.assignedAdvisorName && r.assignedAdvisorName.toLowerCase().includes(userName.split(' ')[0])) return true;
          if (!userId && !userName && (r.assignedAdvisorId === 2 || r.assignedAdvisorName?.includes('Juan'))) return true;
          return false;
        });
      }
      if (role === 'Cliente') {
        const userDni = currentUser?.dni;
        const userEmail = currentUser?.correo_electronico?.toLowerCase();
        const userName = currentUser?.nombre_completo?.toLowerCase();
        return requests.filter(r => {
          if (userDni && r.clientDni === userDni) return true;
          if (userEmail && r.clientEmail?.toLowerCase() === userEmail) return true;
          if (userName && r.clientName && r.clientName.toLowerCase().includes(userName.split(' ')[0])) return true;
          if (!userDni && !userEmail && !userName && (r.clientDni === '72345678' || r.clientName?.includes('María'))) return true;
          return false;
        });
      }
      return requests;
    })
  );

  // 6. CITAS
  private appointmentsSubject = new BehaviorSubject<Appointment[]>([]);
  public appointments$: Observable<Appointment[]> = combineLatest([
    this.appointmentsSubject.asObservable(),
    this.activeRole$,
    this.authService.currentUser$
  ]).pipe(
    map(([appointments, role, currentUser]) => {
      if (role === 'Administrador' || role === 'Soporte TI') return appointments;
      if (role === 'Asesor') {
        const userId = currentUser?.id_usuario;
        const userName = currentUser?.nombre_completo?.toLowerCase();
        return appointments.filter(a => {
          if (userId && a.advisorId === userId) return true;
          if (userName && a.advisorName && a.advisorName.toLowerCase().includes(userName.split(' ')[0])) return true;
          if (!userId && !userName && (a.advisorId === 2 || a.advisorName?.includes('Juan'))) return true;
          return false;
        });
      }
      if (role === 'Cliente') {
        const userName = currentUser?.nombre_completo?.toLowerCase();
        return appointments.filter(a => {
          if (userName && a.clientName && a.clientName.toLowerCase().includes(userName.split(' ')[0])) return true;
          if (!userName && (a.clientName?.includes('María') || a.clientName?.includes('Carlos'))) return true;
          return false;
        });
      }
      return appointments;
    })
  );

  // 7. CAMPAÑAS
  
  // Flags para evitar peticiones duplicadas en paralelo (deduplicación)
  private loadingUsers = false;
  private loadingProveedores = false;
  private loadingServices = false;
  private loadingClients = false;
  private loadingRequests = false;
  private loadingAppointments = false;
  private loadingCampaigns = false;

  private campaignsSubject = new BehaviorSubject<MarketingCampaign[]>([]);
  public campaigns$: Observable<MarketingCampaign[]> = this.campaignsSubject.asObservable();

  constructor() {
    this.authService.currentUser$.subscribe(user => {
      if (user?.rol) {
        this.activeRoleSubject.next(user.rol as UserRole);
      } else {
        this.usersSubject.next([]);
        this.proveedoresSubject.next([]);
        this.servicesSubject.next([]);
        this.clientsSubject.next([]);
        this.requestsSubject.next([]);
        this.appointmentsSubject.next([]);
        this.campaignsSubject.next([]);
      }
    });
  }

  // Carga global inicial desde la base de datos
  loadAllData() {
    if (!this.authService.isAuthenticated()) {
      return;
    }
    const role = this.activeRole;
    if (role === 'Administrador') {
      this.loadUsers();
      this.loadProveedores();
      this.loadServices();
      this.loadClients();
      this.loadRequests();
      this.loadAppointments();
      this.loadCampaigns();
      this.loadSupportTickets();
    } else if (role === 'Soporte TI') {
      this.loadServices();
      this.loadClients();
      this.loadRequests();
      this.loadAppointments();
      this.loadSupportTickets();
    } else if (role === 'Asesor') {
      this.loadServices();
      this.loadClients();
      this.loadRequests();
      this.loadAppointments();
    } else {
      this.loadServices();
      this.loadRequests();
      this.loadAppointments();
    }
  }

  // ==========================================
  // 1. GESTIÓN DE USUARIOS
  // ==========================================
  loadUsers(callback?: (err?: any) => void) {
    if (!this.authService.isAuthenticated() || this.loadingUsers) { if (callback) callback(); return; }
    this.loadingUsers = true;
    this.apiService.getUsers().subscribe({
      next: (users) => {
        this.loadingUsers = false;
        this.usersSubject.next(users || []);
        if (callback) callback();
      },
      error: (err) => {
        this.loadingUsers = false;
        console.warn('Error al cargar usuarios desde API backend:', err);
        if (callback) callback(err);
      }
    });
  }

  getUsers(): SystemUser[] {
    return this.usersSubject.value;
  }

  addUser(user: Omit<SystemUser, 'id' | 'createdAt'> & { contrasena?: string }, callback?: (err?: any) => void) {
    this.apiService.createUser(user).subscribe({
      next: () => {
        this.loadUsers();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al registrar usuario en backend, aplicando fallback:', err);
        const current = this.usersSubject.value;
        const newId = current.length ? Math.max(...current.map(u => u.id)) + 1 : 1;
        const newUser: SystemUser = {
          ...user,
          id: newId,
          createdAt: new Date().toISOString().split('T')[0]
        };
        this.usersSubject.next([newUser, ...current]);
        if (callback) callback(err);
      }
    });
  }

  updateUser(id: number, updated: Partial<SystemUser> & { contrasena?: string }, callback?: (err?: any) => void) {
    this.apiService.updateUser(id, updated).subscribe({
      next: () => {
        this.loadUsers();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al actualizar usuario en backend, aplicando fallback:', err);
        const current = this.usersSubject.value;
        const index = current.findIndex(u => u.id === id);
        if (index !== -1) {
          current[index] = { ...current[index], ...updated };
          this.usersSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  toggleUserStatus(id: number, callback?: (err?: any) => void) {
    const current = this.usersSubject.value;
    const user = current.find(u => u.id === id);
    if (!user) return;
    const newStatus = user.status === 'Activo' ? 'Inactivo' : 'Activo';

    this.apiService.toggleUserStatus(id, newStatus).subscribe({
      next: () => {
        this.loadUsers();
        if (callback) callback();
      },
      error: () => {
        const index = current.findIndex(u => u.id === id);
        if (index !== -1) {
          current[index].status = newStatus;
          this.usersSubject.next([...current]);
        }
        if (callback) callback();
      }
    });
  }

  deleteUser(id: number, callback?: (err?: any) => void) {
    this.apiService.deleteUser(id).subscribe({
      next: () => {
        this.loadUsers();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al eliminar usuario en backend, aplicando fallback:', err);
        const current = this.usersSubject.value;
        this.usersSubject.next(current.filter(u => u.id !== id));
        if (callback) callback(err);
      }
    });
  }

  // ==========================================
  // 2. GESTIÓN DE PROVEEDORES Y ALIADOS
  // ==========================================
  loadProveedores(callback?: (err?: any) => void) {
    if (!this.authService.isAuthenticated() || this.loadingProveedores) { if (callback) callback(); return; }
    this.loadingProveedores = true;
    this.apiService.getProveedores().subscribe({
      next: (provs) => {
        this.loadingProveedores = false;
        this.proveedoresSubject.next(provs || []);
        if (callback) callback();
      },
      error: (err) => {
        this.loadingProveedores = false;
        console.warn('Error al cargar proveedores desde API backend:', err);
        if (callback) callback(err);
      }
    });
  }

  getProveedores(): Proveedor[] {
    return this.proveedoresSubject.value;
  }

  addProveedor(proveedor: Omit<Proveedor, 'id'>, callback?: (err?: any) => void) {
    this.apiService.createProveedor(proveedor).subscribe({
      next: () => {
        this.loadProveedores();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al crear proveedor en backend, aplicando fallback:', err);
        const current = this.proveedoresSubject.value;
        const newId = current.length ? Math.max(...current.map(p => p.id)) + 1 : 1;
        const newProv: Proveedor = { ...proveedor, id: newId };
        this.proveedoresSubject.next([...current, newProv]);
        if (callback) callback(err);
      }
    });
  }

  updateProveedor(id: number, updated: Partial<Proveedor>, callback?: (err?: any) => void) {
    this.apiService.updateProveedor(id, updated).subscribe({
      next: () => {
        this.loadProveedores();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al actualizar proveedor en backend, aplicando fallback:', err);
        const current = this.proveedoresSubject.value;
        const index = current.findIndex(p => p.id === id);
        if (index !== -1) {
          current[index] = { ...current[index], ...updated };
          this.proveedoresSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  toggleProveedorStatus(id: number, callback?: (err?: any) => void) {
    const current = this.proveedoresSubject.value;
    const prov = current.find(p => p.id === id);
    if (!prov) return;
    const newStatus = prov.status === 'Activo' ? 'Inactivo' : 'Activo';

    this.apiService.toggleProveedorStatus(id, newStatus).subscribe({
      next: () => {
        this.loadProveedores();
        if (callback) callback();
      },
      error: () => {
        const index = current.findIndex(p => p.id === id);
        if (index !== -1) {
          current[index].status = newStatus;
          this.proveedoresSubject.next([...current]);
        }
        if (callback) callback();
      }
    });
  }

  deleteProveedor(id: number, callback?: (err?: any) => void) {
    this.apiService.deleteProveedor(id).subscribe({
      next: () => {
        this.loadProveedores();
        if (callback) callback();
      },
      error: (err) => {
        const current = this.proveedoresSubject.value;
        this.proveedoresSubject.next(current.filter(p => p.id !== id));
        if (callback) callback(err);
      }
    });
  }

  // ==========================================
  // 3. GESTIÓN DE SERVICIOS FINANCIEROS
  // ==========================================
  loadPublicServices(callback?: (err?: any) => void) {
    this.apiService.getPublicServices().subscribe({
      next: (services) => {
        this.loadingServices = false;
        this.servicesSubject.next(services || []);
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al cargar servicios públicos desde API backend, usando fallback:', err);
        this.loadServices(callback);
      }
    });
  }

  loadServices(callback?: (err?: any) => void) {
    if (!this.authService.isAuthenticated() || this.loadingServices) { if (callback) callback(); return; }
    this.loadingServices = true;
    this.apiService.getServices().subscribe({
      next: (services) => {
        if (services && services.length > 0) {
          this.servicesSubject.next(services);
        }
        if (callback) callback();
      },
      error: (err) => {
        this.loadingServices = false;
        console.warn('Error al cargar servicios desde API backend:', err);
        if (callback) callback(err);
      }
    });
  }

  getServices(): FinancialService[] {
    return this.servicesSubject.value;
  }

  addService(service: Omit<FinancialService, 'id'>, callback?: (err?: any) => void) {
    this.apiService.createService(service).subscribe({
      next: () => {
        this.loadServices();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al crear servicio en backend, aplicando fallback:', err);
        const current = this.servicesSubject.value;
        const newId = current.length ? Math.max(...current.map(s => s.id)) + 1 : 1;
        const prov = service.idProveedor ? this.proveedoresSubject.value.find(p => p.id === service.idProveedor) : null;
        const newService: FinancialService = {
          ...service,
          id: newId,
          proveedorNombre: prov ? prov.nombreEmpresa : service.proveedorNombre
        };
        this.servicesSubject.next([...current, newService]);
        if (callback) callback(err);
      }
    });
  }

  updateService(id: number, updated: Partial<FinancialService>, callback?: (err?: any) => void) {
    this.apiService.updateService(id, updated).subscribe({
      next: () => {
        this.loadServices();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al actualizar servicio en backend, aplicando fallback:', err);
        const current = this.servicesSubject.value;
        const index = current.findIndex(s => s.id === id);
        if (index !== -1) {
          const provId = updated.idProveedor !== undefined ? updated.idProveedor : current[index].idProveedor;
          const prov = provId ? this.proveedoresSubject.value.find(p => p.id === provId) : null;
          current[index] = {
            ...current[index],
            ...updated,
            proveedorNombre: prov ? prov.nombreEmpresa : current[index].proveedorNombre
          };
          this.servicesSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  toggleServiceStatus(id: number, callback?: (err?: any) => void) {
    const current = this.servicesSubject.value;
    const serv = current.find(s => s.id === id);
    if (!serv) return;
    const newStatus = serv.status === 'Activo' ? 'Inactivo' : 'Activo';

    this.apiService.toggleServiceStatus(id, newStatus).subscribe({
      next: () => {
        this.loadServices();
        if (callback) callback();
      },
      error: () => {
        const index = current.findIndex(s => s.id === id);
        if (index !== -1) {
          current[index].status = newStatus;
          this.servicesSubject.next([...current]);
        }
        if (callback) callback();
      }
    });
  }

  deleteService(id: number, callback?: (err?: any) => void) {
    this.apiService.deleteService(id).subscribe({
      next: () => {
        this.loadServices();
        if (callback) callback();
      },
      error: (err) => {
        const current = this.servicesSubject.value;
        this.servicesSubject.next(current.filter(s => s.id !== id));
        if (callback) callback(err);
      }
    });
  }

  // ==========================================
  // 4. GESTIÓN DE CLIENTES
  // ==========================================
  loadClients(callback?: (err?: any) => void) {
    if (!this.authService.isAuthenticated() || this.loadingClients) { if (callback) callback(); return; }
    this.loadingClients = true;
    this.apiService.getClients().subscribe({
      next: (clients) => {
        this.loadingClients = false;
        this.clientsSubject.next(clients || []);
        if (callback) callback();
      },
      error: (err) => {
        this.loadingClients = false;
        console.warn('Error al cargar clientes desde API backend:', err);
        if (callback) callback(err);
      }
    });
  }

  getClients(): Client[] {
    const all = this.clientsSubject.value;
    const role = this.activeRole;
    if (role === 'Administrador') return all;
    const currentUser = this.authService.getUser();
    if (role === 'Asesor') {
      const userId = currentUser?.id_usuario;
      const userName = currentUser?.nombre_completo?.toLowerCase();
      const requestsOfAdvisor = this.requestsSubject.value.filter(r => {
        if (userId && r.assignedAdvisorId === userId) return true;
        if (userName && r.assignedAdvisorName && r.assignedAdvisorName.toLowerCase().includes(userName.split(' ')[0])) return true;
        return false;
      });
      const clientDnis = new Set(requestsOfAdvisor.map(r => r.clientDni?.trim()).filter(Boolean));
      const clientEmails = new Set(requestsOfAdvisor.map(r => r.clientEmail?.trim().toLowerCase()).filter(Boolean));

      return all.filter(c => {
        if (userId && c.assignedAdvisorId === userId) return true;
        if (userName && c.assignedAdvisorName && c.assignedAdvisorName.toLowerCase().includes(userName.split(' ')[0])) return true;
        if (c.dni && clientDnis.has(c.dni.trim())) return true;
        if (c.email && clientEmails.has(c.email.trim().toLowerCase())) return true;
        if (!userId && !userName && (c.assignedAdvisorId === 2 || c.assignedAdvisorName?.includes('Juan'))) return true;
        return false;
      });
    }
    if (role === 'Cliente') {
      const userDni = currentUser?.dni;
      const userEmail = currentUser?.correo_electronico?.toLowerCase();
      return all.filter(c => {
        if (userDni && c.dni === userDni) return true;
        if (userEmail && c.email?.toLowerCase() === userEmail) return true;
        if (!userDni && !userEmail && (c.dni === '72345678' || c.name?.includes('María'))) return true;
        return false;
      });
    }
    return all;
  }

  getAllClients(): Client[] {
    return this.clientsSubject.value;
  }

  addClient(client: Omit<Client, 'id'>, callback?: (err?: any) => void) {
    this.apiService.createClient(client).subscribe({
      next: () => {
        this.loadClients();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al crear cliente en backend, aplicando fallback:', err);
        const current = this.clientsSubject.value;
        const newId = current.length ? Math.max(...current.map(c => c.id)) + 1 : 1;
        const newClient: Client = { ...client, id: newId };
        this.clientsSubject.next([...current, newClient]);
        if (callback) callback(err);
      }
    });
  }

  updateClient(id: number, updated: Partial<Client>, callback?: (err?: any) => void) {
    this.apiService.updateClient(id, updated).subscribe({
      next: () => {
        this.loadClients();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al actualizar cliente en backend, aplicando fallback:', err);
        const current = this.clientsSubject.value;
        const index = current.findIndex(c => c.id === id);
        if (index !== -1) {
          current[index] = { ...current[index], ...updated };
          this.clientsSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  assignAdvisorToClient(clientId: number, advisorId: number, advisorName: string, callback?: (err?: any) => void) {
    this.apiService.assignAdvisorToClient(clientId, advisorId).subscribe({
      next: () => {
        this.loadClients();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al asignar asesor a cliente en backend, aplicando fallback:', err);
        const current = this.clientsSubject.value;
        const index = current.findIndex(c => c.id === clientId);
        if (index !== -1) {
          current[index].assignedAdvisorId = advisorId;
          current[index].assignedAdvisorName = advisorName;
          this.clientsSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  toggleClientStatus(id: number, callback?: (err?: any) => void) {
    const current = this.clientsSubject.value;
    const client = current.find(c => c.id === id);
    if (!client) return;
    const newStatus = client.status === 'Activo' ? 'Inactivo' : 'Activo';

    this.apiService.toggleClientStatus(id, newStatus).subscribe({
      next: () => {
        this.loadClients();
        if (callback) callback();
      },
      error: () => {
        const index = current.findIndex(c => c.id === id);
        if (index !== -1) {
          current[index].status = newStatus;
          this.clientsSubject.next([...current]);
        }
        if (callback) callback();
      }
    });
  }

  deleteClient(id: number, callback?: (err?: any) => void) {
    this.apiService.deleteClient(id).subscribe({
      next: () => {
        this.loadClients();
        if (callback) callback();
      },
      error: (err) => {
        const current = this.clientsSubject.value;
        this.clientsSubject.next(current.filter(c => c.id !== id));
        if (callback) callback(err);
      }
    });
  }

  // ==========================================
  // 5. GESTIÓN DE SOLICITUDES DE ASESORÍA
  // ==========================================
  loadRequests(callback?: (err?: any) => void) {
    if (!this.authService.isAuthenticated() || this.loadingRequests) { if (callback) callback(); return; }
    this.loadingRequests = true;
    this.apiService.getRequests().subscribe({
      next: (requests) => {
        this.loadingRequests = false;
        this.requestsSubject.next(requests || []);
        if (callback) callback();
      },
      error: (err) => {
        this.loadingRequests = false;
        console.warn('Error al cargar solicitudes desde API backend:', err);
        if (callback) callback(err);
      }
    });
  }

  getRequests(): AdvisoryRequest[] {
    const all = this.requestsSubject.value;
    const role = this.activeRole;
    if (role === 'Administrador') return all;
    const currentUser = this.authService.getUser();
    if (role === 'Asesor') {
      const userId = currentUser?.id_usuario;
      const userName = currentUser?.nombre_completo?.toLowerCase();
      return all.filter(r => {
        if (userId && r.assignedAdvisorId === userId) return true;
        if (userName && r.assignedAdvisorName && r.assignedAdvisorName.toLowerCase().includes(userName.split(' ')[0])) return true;
        if (!userId && !userName && (r.assignedAdvisorId === 2 || r.assignedAdvisorName?.includes('Juan'))) return true;
        return false;
      });
    }
    if (role === 'Cliente') {
      const userDni = currentUser?.dni;
      const userEmail = currentUser?.correo_electronico?.toLowerCase();
      const userName = currentUser?.nombre_completo?.toLowerCase();
      return all.filter(r => {
        if (userDni && r.clientDni === userDni) return true;
        if (userEmail && r.clientEmail?.toLowerCase() === userEmail) return true;
        if (userName && r.clientName && r.clientName.toLowerCase().includes(userName.split(' ')[0])) return true;
        if (!userDni && !userEmail && !userName && (r.clientDni === '72345678' || r.clientName?.includes('María'))) return true;
        return false;
      });
    }
    return all;
  }

  getAllRequests(): AdvisoryRequest[] {
    return this.requestsSubject.value;
  }

  addRequest(request: Omit<AdvisoryRequest, 'id' | 'status' | 'date' | 'estadoPago'> & { estadoPago?: PaymentStatus; id?: string }, callback?: (err?: any, createdId?: string) => void) {
    const current = this.requestsSubject.value;
    const newId = `SOL-${(current.length + 1).toString().padStart(3, '0')}`;

    const service = this.servicesSubject.value.find(s => s.id === request.serviceId);
    const provId = request.idProveedor || service?.idProveedor;
    let provName = request.proveedorNombre || service?.proveedorNombre;
    let comisionPct = request.comisionAliadoPct;

    if (provId) {
      const prov = this.proveedoresSubject.value.find(p => p.id === provId);
      if (prov) {
        provName = prov.nombreEmpresa;
        comisionPct = prov.comisionPct;
      }
    }

    const price = request.servicePrecio || service?.precio || 0;
    const comisionAmount = comisionPct ? Number((price * (comisionPct / 100)).toFixed(2)) : 0;

    const payload: Partial<AdvisoryRequest> = {
      ...request,
      serviceId: Number(request.serviceId),
      idProveedor: provId,
      proveedorNombre: provName,
      comisionAliadoPct: comisionPct,
      montoComisionBroker: comisionAmount,
      servicePrecio: price,
      estadoPago: request.estadoPago || 'Pendiente'
    };

    this.apiService.createRequest(payload).subscribe({
      next: (res: any) => {
        const returnedId = res?.id_solicitud || newId;
        this.loadRequests();
        this.loadClients();
        if (callback) callback(null, returnedId);
      },
      error: (err) => {
        console.warn('Error al crear solicitud en backend, aplicando fallback:', err);
        const newRequest: AdvisoryRequest = {
          ...request,
          id: newId,
          serviceId: Number(request.serviceId),
          idProveedor: provId,
          proveedorNombre: provName,
          comisionAliadoPct: comisionPct,
          montoComisionBroker: comisionAmount,
          servicePrecio: price,
          estadoPago: request.estadoPago || 'Pendiente',
          status: 'Nueva',
          date: new Date().toISOString().split('T')[0]
        };
        this.requestsSubject.next([newRequest, ...current]);
        if (callback) callback(err, newId);
      }
    });
  }

  assignAdvisorToRequest(requestId: string, advisorId: number, advisorName: string, callback?: (err?: any) => void) {
    this.apiService.assignAdvisorToRequest(requestId, advisorId).subscribe({
      next: () => {
        this.loadRequests();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al asignar asesor a solicitud en backend, aplicando fallback:', err);
        const current = this.requestsSubject.value;
        const index = current.findIndex(r => r.id === requestId);
        if (index !== -1) {
          current[index].assignedAdvisorId = advisorId;
          current[index].assignedAdvisorName = advisorName;
          if (current[index].status === 'Nueva') {
            current[index].status = 'Pendiente';
          }
          this.requestsSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  updateRequestStatus(requestId: string, status: RequestStatus, callback?: (err?: any) => void) {
    this.apiService.updateRequestStatus(requestId, status).subscribe({
      next: () => {
        this.loadRequests();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al cambiar estado de solicitud en backend, aplicando fallback:', err);
        const current = this.requestsSubject.value;
        const index = current.findIndex(r => r.id === requestId);
        if (index !== -1) {
          current[index].status = status;
          this.requestsSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  logAdvisorySession(requestId: string, notes: string, outcome: string, callback?: (err?: any) => void) {
    this.apiService.logAdvisorySession(requestId, notes, outcome).subscribe({
      next: () => {
        this.loadRequests();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al registrar sesión de asesoría en backend, aplicando fallback:', err);
        const current = this.requestsSubject.value;
        const index = current.findIndex(r => r.id === requestId);
        if (index !== -1) {
          current[index].advisoryNotes = notes;
          current[index].advisoryOutcome = outcome;
          current[index].status = 'Atendida';
          this.requestsSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  closeRequest(requestId: string, closureNotes: string, targetStatus: RequestStatus = 'Finalizada', callback?: (err?: any) => void) {
    this.apiService.closeRequest(requestId, closureNotes, targetStatus).subscribe({
      next: () => {
        this.loadRequests();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al cerrar solicitud en backend, aplicando fallback:', err);
        const current = this.requestsSubject.value;
        const index = current.findIndex(r => r.id === requestId);
        if (index !== -1) {
          current[index].closureNotes = closureNotes;
          current[index].status = targetStatus;
          if (targetStatus === 'Nula / Abandonada') {
            current[index].montoComisionBroker = 0;
          }
          this.requestsSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  validatePayment(requestId: string, data?: { monto_pagado?: number; numero_operacion_yape?: string }, callback?: (err?: any) => void) {
    this.apiService.validatePayment(requestId, data).subscribe({
      next: () => {
        this.loadRequests();
        this.loadClients();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al validar pago en backend, aplicando fallback:', err);
        const current = this.requestsSubject.value;
        const index = current.findIndex(r => r.id === requestId);
        if (index !== -1) {
          current[index].estadoPago = 'Pagado';
          if (!current[index].montoPagado && current[index].servicePrecio) {
            current[index].montoPagado = current[index].servicePrecio;
          }
          this.requestsSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  rejectPayment(requestId: string, callback?: (err?: any) => void) {
    this.apiService.rejectPayment(requestId).subscribe({
      next: () => {
        this.loadRequests();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al rechazar pago en backend, aplicando fallback:', err);
        const current = this.requestsSubject.value;
        const index = current.findIndex(r => r.id === requestId);
        if (index !== -1) {
          current[index].estadoPago = 'Rechazado';
          this.requestsSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  // ==========================================
  // 6. GESTIÓN DE CITAS (Appointments)
  // ==========================================
  loadAppointments(callback?: (err?: any) => void) {
    if (!this.authService.isAuthenticated() || this.loadingAppointments) { if (callback) callback(); return; }
    this.loadingAppointments = true;
    this.apiService.getAppointments().subscribe({
      next: (appointments) => {
        this.loadingAppointments = false;
        this.appointmentsSubject.next(appointments || []);
        if (callback) callback();
      },
      error: (err) => {
        this.loadingAppointments = false;
        console.warn('Error al cargar citas desde API backend:', err);
        if (callback) callback(err);
      }
    });
  }

  getAppointments(): Appointment[] {
    const all = this.appointmentsSubject.value;
    const role = this.activeRole;
    if (role === 'Administrador') return all;
    const currentUser = this.authService.getUser();
    if (role === 'Asesor') {
      const userId = currentUser?.id_usuario;
      const userName = currentUser?.nombre_completo?.toLowerCase();
      return all.filter(a => {
        if (userId && a.advisorId === userId) return true;
        if (userName && a.advisorName && a.advisorName.toLowerCase().includes(userName.split(' ')[0])) return true;
        if (!userId && !userName && (a.advisorId === 2 || a.advisorName?.includes('Juan'))) return true;
        return false;
      });
    }
    if (role === 'Cliente') {
      const userName = currentUser?.nombre_completo?.toLowerCase();
      return all.filter(a => {
        if (userName && a.clientName && a.clientName.toLowerCase().includes(userName.split(' ')[0])) return true;
        if (!userName && (a.clientName?.includes('María') || a.clientName?.includes('Carlos'))) return true;
        return false;
      });
    }
    return all;
  }

  getAllAppointments(): Appointment[] {
    return this.appointmentsSubject.value;
  }

  addAppointment(appointment: Omit<Appointment, 'id' | 'status'>, callback?: (err?: any) => void) {
    const current = this.appointmentsSubject.value;
    const newId = `CIT-${(current.length + 1).toString().padStart(3, '0')}`;

    const payload: Partial<Appointment> = {
      ...appointment,
      id: newId,
      status: 'Programada'
    };

    this.apiService.createAppointment(payload).subscribe({
      next: () => {
        this.loadAppointments();
        this.loadRequests();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al registrar cita en backend, aplicando fallback:', err);
        const newAppointment: Appointment = {
          ...appointment,
          id: newId,
          status: 'Programada'
        };
        this.appointmentsSubject.next([newAppointment, ...current]);
        if (appointment.requestId) {
          this.updateRequestStatus(appointment.requestId, 'En Proceso');
        }
        if (callback) callback(err);
      }
    });
  }

  updateAppointment(id: string, updated: Partial<Appointment>, callback?: (err?: any) => void) {
    this.apiService.updateAppointment(id, updated).subscribe({
      next: () => {
        this.loadAppointments();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al actualizar cita en backend, aplicando fallback:', err);
        const current = this.appointmentsSubject.value;
        const index = current.findIndex(a => a.id === id);
        if (index !== -1) {
          current[index] = { ...current[index], ...updated };
          this.appointmentsSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  updateAppointmentStatus(id: string, status: AppointmentStatus, callback?: (err?: any) => void) {
    this.apiService.updateAppointmentStatus(id, status).subscribe({
      next: () => {
        this.loadAppointments();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al cambiar estado de cita en backend, aplicando fallback:', err);
        const current = this.appointmentsSubject.value;
        const index = current.findIndex(a => a.id === id);
        if (index !== -1) {
          current[index].status = status;
          this.appointmentsSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  logAppointmentAttention(id: string, notes: string, outcome?: string, callback?: (err?: any) => void) {
    this.apiService.logAppointmentAttention(id, notes, outcome).subscribe({
      next: () => {
        this.loadAppointments();
        this.loadRequests();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al registrar atención de cita en backend, aplicando fallback:', err);
        const current = this.appointmentsSubject.value;
        const index = current.findIndex(a => a.id === id);
        if (index !== -1) {
          current[index].status = 'Realizada';
          current[index].attentionNotes = notes;
          current[index].advisoryOutcome = outcome;
          this.appointmentsSubject.next([...current]);

          const reqId = current[index].requestId;
          if (reqId) {
            this.logAdvisorySession(reqId, notes, outcome || 'Atención en cita concluida exitosamente');
          }
        }
        if (callback) callback(err);
      }
    });
  }

  deleteAppointment(id: string, callback?: (err?: any) => void) {
    this.apiService.deleteAppointment(id).subscribe({
      next: () => {
        this.loadAppointments();
        if (callback) callback();
      },
      error: (err) => {
        const current = this.appointmentsSubject.value;
        this.appointmentsSubject.next(current.filter(a => a.id !== id));
        if (callback) callback(err);
      }
    });
  }

  // ==========================================
  // 7. GESTIÓN DE CAMPAÑAS DE MARKETING
  // ==========================================
  loadCampaigns(callback?: (err?: any) => void) {
    if (!this.authService.isAuthenticated() || this.loadingCampaigns) { if (callback) callback(); return; }
    this.loadingCampaigns = true;
    this.apiService.getCampaigns().subscribe({
      next: (campaigns) => {
        this.loadingCampaigns = false;
        this.campaignsSubject.next(campaigns || []);
        if (callback) callback();
      },
      error: (err) => {
        this.loadingCampaigns = false;
        console.warn('Error al cargar campañas desde API backend:', err);
        if (callback) callback(err);
      }
    });
  }

  getCampaigns(): MarketingCampaign[] {
    return this.campaignsSubject.value;
  }

  addCampaign(campaign: Omit<MarketingCampaign, 'id' | 'createdAt'>, callback?: (err?: any) => void) {
    this.apiService.createCampaign(campaign).subscribe({
      next: () => {
        this.loadCampaigns();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al registrar campaña en backend, aplicando fallback:', err);
        const current = this.campaignsSubject.value;
        const newId = current.length ? Math.max(...current.map(c => c.id)) + 1 : 1;
        const newCampaign: MarketingCampaign = {
          ...campaign,
          id: newId,
          createdAt: new Date().toISOString().split('T')[0]
        };
        this.campaignsSubject.next([newCampaign, ...current]);
        if (callback) callback(err);
      }
    });
  }

  updateCampaign(id: number, updated: Partial<MarketingCampaign>, callback?: (err?: any) => void) {
    this.apiService.updateCampaign(id, updated).subscribe({
      next: () => {
        this.loadCampaigns();
        if (callback) callback();
      },
      error: (err) => {
        console.warn('Error al actualizar campaña en backend, aplicando fallback:', err);
        const current = this.campaignsSubject.value;
        const index = current.findIndex(c => c.id === id);
        if (index !== -1) {
          current[index] = { ...current[index], ...updated };
          this.campaignsSubject.next([...current]);
        }
        if (callback) callback(err);
      }
    });
  }

  toggleCampaignStatus(id: number, callback?: (err?: any) => void) {
    const current = this.campaignsSubject.value;
    const campaign = current.find(c => c.id === id);
    if (!campaign) return;
    const nextStatus = campaign.status === 'Activa' ? 'Inactiva' : 'Activa';

    this.apiService.toggleCampaignStatus(id, nextStatus).subscribe({
      next: () => {
        this.loadCampaigns();
        if (callback) callback();
      },
      error: () => {
        const index = current.findIndex(c => c.id === id);
        if (index !== -1) {
          current[index].status = nextStatus;
          this.campaignsSubject.next([...current]);
        }
        if (callback) callback();
      }
    });
  }

  deleteCampaign(id: number, callback?: (err?: any) => void) {
    this.apiService.deleteCampaign(id).subscribe({
      next: () => {
        this.loadCampaigns();
        if (callback) callback();
      },
      error: (err) => {
        const current = this.campaignsSubject.value;
        this.campaignsSubject.next(current.filter(c => c.id !== id));
        if (callback) callback(err);
      }
    });
  }

  getActiveCampaignsForClient(clientDni?: string, clientEmail?: string): MarketingCampaign[] {
    const user = this.authService.getUser();
    const dni = clientDni || user?.dni;
    const email = (clientEmail || user?.correo_electronico)?.toLowerCase();

    const clientRequests = this.requestsSubject.value.filter(r => {
      if (dni && r.clientDni === dni) return true;
      if (email && r.clientEmail?.toLowerCase() === email) return true;
      return false;
    });

    const serviceIds = clientRequests.map(r => r.serviceId).filter(Boolean);
    const providerIds = clientRequests.map(r => r.idProveedor).filter(Boolean);

    return this.campaignsSubject.value.filter(c => {
      if (c.status !== 'Activa') return false;
      // Si la campaña no tiene filtros específicos de servicio ni proveedor, aplica para TODOS los clientes
      const isGeneral = (!c.targetServiceId || c.targetServiceId === 0) && (!c.targetProveedorId || c.targetProveedorId === 0);
      if (isGeneral) return true;

      const matchesService = c.targetServiceId ? serviceIds.includes(c.targetServiceId) : true;
      const matchesProveedor = c.targetProveedorId ? providerIds.includes(c.targetProveedorId) : true;

      return (c.targetServiceId && matchesService) || (c.targetProveedorId && matchesProveedor);
    });
  }

  // =========================================================================
  // 8. MESA DE AYUDA, INCIDENTES, CONTROL DE CAMBIOS Y KEDB
  // =========================================================================
  private readonly STORAGE_KEY_SUPPORT = 'finnova_support_changes_v5';

  private readonly DEFAULT_SUPPORT_TICKETS: SupportChangeTicket[] = [
    // =========================================================================
    // INCIDENTES CRÍTICOS Y OPERATIVOS FINNOVA (ITIL 4, SLA & KEDB)
    // =========================================================================
    {
      id_ticket: 'INC-2026-001',
      codigo_jira: 'INC-TI-101',
      titulo: '[P1-CRÍTICO] Saturación de conexiones SSL TiDB Cloud durante validación concurrente de pagos Yape',
      descripcion: 'Agotamiento del pool de conexiones SSL/TLS hacia TiDB Cloud AWS ante ráfaga de 50 transacciones concurrentes de validación de comprobantes Yape, arrojando excepciones ER_CON_COUNT_ERROR y denegación de servicio a clientes.',
      tipo_solicitud: 'Incidente Técnico',
      solicitante_nombre: 'Ing. Carlos Mendoza (Soporte TI)',
      solicitante_rol: 'Soporte TI',
      prioridad: 'Crítica',
      severidad_sla: 'P1 - Crítico',
      urgencia: 'Crítica',
      impacto: 'Global (Toda la Plataforma)',
      codigo_error: 'ER_CON_COUNT_ERROR: Too many connections',
      entorno: 'Producción',
      pasos_reproducir: '1. Enviar 50 peticiones simultáneas a POST /api/solicitudes/validar-voucher.\n2. Conexiones SSL superan el pool inicial (limite: 5).\n3. TiDB rechaza nuevos sockets TLS con timeout de 10s.',
      stack_trace_logs: 'Error: ER_CON_COUNT_ERROR at Pool.getConnection (mysql2/lib/pool.js:52)\nat async validarPago (/src/controllers/solicitudController.js:142)',
      solucion_temporal_workaround: 'Incremento dinámico en caliente a connectionLimit: 15 y purga de conexiones inactivas idle en Render.',
      mtta_sla_min: 15,
      mttr_sla_horas: 2,
      cumplimiento_sla: 'Dentro de SLA',
      asignado_a_rol: 'Ingeniero TI L2',
      atendido_por: 'Ing. Carlos Mendoza (Soporte TI L2)',
      aprobado_por: 'Fiorella Gamarra (Admin / CAB)',
      rca_causa_raiz: 'Pool de conexiones en Render (connectionLimit: 5) no reutilizaba sockets TLS ni cerraba conexiones inactivas bajo ráfagas concurrentes de validación Yape.',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Infraestructura',
      tipo_cambio_itil: 'Normal (CHN)',
      estado: 'Completado',
      componente_afectado: 'TiDB Cloud Serverless / Pool de Conexiones',
      ventana_calendarizacion: 'Pase ejecutado en Ventana FSC Dom 01:00 AM',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md#PASE-BE-2026-02',
      plan_rollback: 'Restaurar pool previo connectionLimit: 5 y reiniciar contenedor Render.',
      resolucion_tecnica: 'Workaround estabilizó servicio en 25 min (MTTA: 8m, MTTR: 1.2h). Pase definitivo FCC-102 con keepAlive TLS y pool optimizado.',
      fecha_registro: '2026-11-08',
      fecha_cierre: '2026-11-08',
      kb_id: 'KEDB-FIN-001',
      sintoma_detectado: 'HTTP 500 masivos en POST /api/solicitudes/validar-voucher + excepción mysql2 ER_CON_COUNT_ERROR en logs de Render.',
      diagnostico_tecnico: 'Se inspeccionó SHOW FULL PROCESSLIST en TiDB Cloud detectando 100% de sockets en estado Sleep > 60s y cola de espera saturada en mysql2.',
      acciones_aplicadas: [
        '1. Se elevó DB_CONNECTION_LIMIT de 5 a 15 en Environment Variables de Render Cloud.',
        '2. Se habilitó enableKeepAlive: true, keepAliveInitialDelay: 10000 e idleTimeout: 60000 en src/config/db.js.',
        '3. Se aplicó pool.releaseConnection() explícito dentro de bloque finally en solicitudController.js.',
        '4. Se ejecutó purga de sesiones huérfanas en TiDB Cloud y redeploy sin downtime.'
      ],
      comandos_ejecutados: 'mysql -h gateway01.us-east-1.prod.aws.tidbcloud.com -P 4000 --ssl-mode=VERIFY_IDENTITY -e "SHOW PROCESSLIST; SELECT COUNT(*) FROM information_schema.PROCESSLIST;"\ncurl -s -w "\\nHTTP %{http_code} - %{time_total}s\\n" https://backend-finnova.onrender.com/api/health',
      archivos_modificados: 'backend-finnova/src/config/db.js | backend-finnova/src/controllers/solicitudController.js',
      validacion_post_cierre: 'Prueba de carga k6 con 60 VUs durante 3 min: 0% errores 5xx, latencia P95 = 240ms, uso máximo del pool = 9/15 sockets.',
      lecciones_aprendidas: 'Crear regla de monitoreo WARNING cuando conexiones activas > 70% del pool o latencia BD > 1500ms para prevenir saturación antes de llegar a P1.',
      tiempo_mtta_real_min: 8,
      tiempo_mttr_real_horas: 1.2,
      etiquetas_kb: ['TiDB', 'SSL', 'ER_CON_COUNT_ERROR', 'Pool', 'HTTP-500', 'Yape'],
      publicado_kb: true,
      veces_reutilizada: 3
    },
    {
      id_ticket: 'INC-2026-002',
      codigo_jira: 'INC-TI-102',
      titulo: '[P1-CRÍTICO] Bloqueo masivo HTTP 429 en login de asesores y pasarela por proxy inverso Render',
      descripcion: 'El balanceador de carga de Render enmascaraba las IPs de origen de todos los asesores y clientes bajo una única IP interna compartida, disparando el middleware express-rate-limit y bloqueando el acceso general al sistema.',
      tipo_solicitud: 'Incidente Técnico',
      solicitante_nombre: 'Juan Pérez (Asesor)',
      solicitante_rol: 'Asesor',
      prioridad: 'Crítica',
      severidad_sla: 'P1 - Crítico',
      urgencia: 'Crítica',
      impacto: 'Global (Toda la Plataforma)',
      codigo_error: 'HTTP 429 Too Many Requests',
      entorno: 'Producción',
      pasos_reproducir: '1. Iniciar sesión desde 3 cuentas de asesor simultáneas desde la misma red.\n2. Al quinto intento la IP compartida del balanceador de Render es bloqueada.',
      stack_trace_logs: 'RateLimitError: Demasiadas peticiones desde la IP 10.128.0.4. Intente en 15 minutos.\nat rateLimitMiddleware (/src/middlewares/authMiddleware.js:28)',
      solucion_temporal_workaround: 'Bypass de lista blanca para subred de asesores y reinicio de caché en memoria de rateLimiter.',
      mtta_sla_min: 15,
      mttr_sla_horas: 2,
      cumplimiento_sla: 'Dentro de SLA',
      asignado_a_rol: 'Ingeniero TI L2',
      atendido_por: 'Ing. Carlos Mendoza (Soporte TI L2)',
      aprobado_por: 'Fiorella Gamarra (Admin / CAB)',
      rca_causa_raiz: 'Falta de directiva app.set("trust proxy", 1) en Express provocaba que req.ip leyera la IP interna del reverse proxy de Render (10.128.0.4) en lugar de X-Forwarded-For.',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Infraestructura',
      tipo_cambio_itil: 'Emergencia (CHE)',
      estado: 'Completado',
      componente_afectado: 'Backend Express / Rate Limiting',
      ventana_calendarizacion: 'Hotfix Inmediato eCAB (18/10/2026)',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md#PASE-BE-2026-01',
      plan_rollback: 'Rollback to previous deploy en consola Render (RTO < 3 min).',
      resolucion_tecnica: 'Resuelto con Pase de Emergencia FCC-101. MTTA: 10m, MTTR: 45m.',
      fecha_registro: '2026-11-09',
      fecha_cierre: '2026-11-09',
      kb_id: 'KEDB-FIN-002',
      sintoma_detectado: 'Múltiples asesores y clientes reciben HTTP 429 Too Many Requests en /api/auth/login aunque no hayan fallado su contraseña.',
      diagnostico_tecnico: 'Al revisar logs de Express, todas las peticiones mostraban req.ip = 10.128.0.4 (IP privada de Render Edge Proxy) agotando el bucket global de express-rate-limit.',
      acciones_aplicadas: [
        '1. Workaround inmediato: reinicio de instancia Render para limpiar contadores en RAM del rateLimiter.',
        '2. Hotfix eCAB (FCC-101): se agregó app.set("trust proxy", 1) antes de los middlewares en server.js.',
        '3. Se configuró keyGenerator usando req.ip resuelto desde X-Forwarded-For y standardHeaders: true.',
        '4. Se excluyó GET /api/health del limitador para evitar falsos bloqueos de sondas de monitoreo.'
      ],
      comandos_ejecutados: 'git checkout -b hotfix/FCC-101-trust-proxy\n# server.js -> app.set("trust proxy", 1);\nfor i in {1..10}; do curl -s -o /dev/null -w "Req $i: %{http_code}\\n" https://backend-finnova.onrender.com/api/servicios/publicos; done',
      archivos_modificados: 'backend-finnova/server.js | backend-finnova/src/middlewares/rateLimitMiddleware.js',
      validacion_post_cierre: '15 logins concurrentes desde 3 IPs distintas retornaron HTTP 200; solo una IP con >20 intentos fallidos recibió 429 sin afectar al resto.',
      lecciones_aprendidas: 'Implementar alerta automática cuando la tasa de HTTP 429 supere 5 respuestas/minuto en /api/auth/login para diferenciar ataque de fuerza bruta vs fallo de proxy.',
      tiempo_mtta_real_min: 10,
      tiempo_mttr_real_horas: 0.75,
      etiquetas_kb: ['HTTP-429', 'Render', 'trust-proxy', 'RateLimit', 'Express', 'Auth'],
      publicado_kb: true,
      veces_reutilizada: 4
    },
    {
      id_ticket: 'INC-2026-003',
      codigo_jira: 'INC-TI-103',
      titulo: '[P2-ALTO] Timeout HTTP 504 en carga de catálogo por Cold Start prolongado (>55s) en Render Free Tier',
      descripcion: 'Tras 15 minutos de inactividad, el contenedor de Render se suspende. Al ingresar un cliente a la landing page o solicitar servicio, el tiempo de arranque frío excedía los 50 segundos, generando aborto de petición en el frontend Angular.',
      tipo_solicitud: 'Incidente Técnico',
      solicitante_nombre: 'María López (Cliente)',
      solicitante_rol: 'Cliente',
      prioridad: 'Alta',
      severidad_sla: 'P2 - Alto',
      urgencia: 'Alta',
      impacto: 'Global (Toda la Plataforma)',
      codigo_error: 'HTTP 504 Gateway Timeout / ERR_CONNECTION_TIMED_OUT',
      entorno: 'Producción',
      pasos_reproducir: '1. Dejar la aplicación sin tráfico durante 20 minutos.\n2. Ingresar a https://finnova-nine.vercel.app/request-form.\n3. La consulta a /api/servicios demora más de 45s y falla.',
      stack_trace_logs: 'HttpErrorResponse: Http failure response for https://backend-finnova.onrender.com/api/servicios: 504 Gateway Timeout',
      solucion_temporal_workaround: 'Ejecución manual de curl https://backend-finnova.onrender.com/api/health desde terminal de soporte cada 15 min.',
      mtta_sla_min: 30,
      mttr_sla_horas: 6,
      cumplimiento_sla: 'Dentro de SLA',
      asignado_a_rol: 'Ingeniero TI L2',
      atendido_por: 'Ing. Carlos Mendoza (Soporte TI L2)',
      aprobado_por: 'Fiorella Gamarra (Admin / CAB)',
      rca_causa_raiz: 'Suspensión automática por inactividad (spin-down a los 15 min) en contenedores Render Free Tier sin sonda sintética periódica.',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Calendario',
      tipo_cambio_itil: 'Estándar (CHS)',
      estado: 'Completado',
      componente_afectado: 'Cronograma Automatizado / scripts/keepAlive.js',
      ventana_calendarizacion: 'Pase Estándar FCC-110 (Lunes a Sábado 08:00 - 22:00 h)',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md#PASE-BE-2026-03',
      plan_rollback: 'Detener proceso cron keepAlive.js en caso de saturar cuota mensual.',
      resolucion_tecnica: 'Se implementó Cron Job keepAlive.js y monitoreo sintético cada 10-15 min. Cold start erradicado (latencia actual: 180ms). MTTA: 18m, MTTR: 3.5h.',
      fecha_registro: '2026-11-10',
      fecha_cierre: '2026-11-10',
      kb_id: 'KEDB-FIN-003',
      sintoma_detectado: 'Primera petición GET /api/servicios/publicos tarda > 45,000 ms o aborta con HTTP 504 Gateway Timeout.',
      diagnostico_tecnico: 'Render Dashboard mostró evento "Instance spun down due to inactivity" exactamente 15 min después del último request HTTP.',
      acciones_aplicadas: [
        '1. Workaround L2: disparo inmediato de curl GET /api/health para reactivar el contenedor.',
        '2. Implementación de sonda sintética automatizada (keepAlive.js + GitHub Actions synthetic-monitor.yml cada 15 min).',
        '3. Adición de timeout controlado y reintento exponencial en carga de catálogo público Angular.',
        '4. Configuración de umbral WARNING > 1500ms y EXCEPTION > 4000ms en monitor de eventos.'
      ],
      comandos_ejecutados: 'node scripts/event-monitor.mjs --once\ncurl -s -o /dev/null -w "Status: %{http_code} | TTFB: %{time_starttransfer}s | Total: %{time_total}s\\n" https://backend-finnova.onrender.com/api/servicios/publicos',
      archivos_modificados: 'scripts/event-monitor.mjs | .github/workflows/synthetic-monitor.yml | backend-finnova/scripts/keepAlive.js',
      validacion_post_cierre: '24 horas continuas de sondeo sin spin-down: latencia media bajó de 52,000ms a 210ms, disponibilidad medida 99.94%.',
      lecciones_aprendidas: 'Mantener monitoreo sintético externo independiente de Render (GitHub Actions / UptimeRobot) para garantizar calentamiento continuo y detección proactiva.',
      tiempo_mtta_real_min: 18,
      tiempo_mttr_real_horas: 3.5,
      etiquetas_kb: ['HTTP-504', 'ColdStart', 'Render', 'KeepAlive', 'Timeout', 'Latencia'],
      publicado_kb: true,
      veces_reutilizada: 5
    },
    {
      id_ticket: 'INC-2026-004',
      codigo_jira: 'INC-TI-104',
      titulo: '[P3-MEDIO] Error 413 Payload Too Large al adjuntar voucher Yape en alta resolución (>3MB) desde móvil',
      descripcion: 'Clientes reportan imposibilidad de finalizar su solicitud de crédito cuando la fotografía del voucher tomada con cámara de 48MP genera un string Base64 superior a 3.5MB, superando el límite express.json({ limit: "2mb" }).',
      tipo_solicitud: 'Incidente Técnico',
      solicitante_nombre: 'Juan Pérez (Asesor)',
      solicitante_rol: 'Asesor',
      prioridad: 'Media',
      severidad_sla: 'P3 - Medio',
      urgencia: 'Media',
      impacto: 'Departamental (Asesores/Cobranzas)',
      codigo_error: 'HTTP 413 Payload Too Large',
      entorno: 'Producción',
      pasos_reproducir: '1. Adjuntar fotografía de voucher capturada con cámara HD (> 3MB).\n2. Clic en Enviar Solicitud.\n3. La consola responde con Payload Too Large.',
      stack_trace_logs: 'PayloadTooLargeError: request entity too large at readStream (raw-body/index.js:155)',
      solucion_temporal_workaround: 'Instruir al cliente a recortar la foto o enviar captura de pantalla de menor resolución mientras se despliega compresión.',
      mtta_sla_min: 120,
      mttr_sla_horas: 24,
      cumplimiento_sla: 'Dentro de SLA',
      asignado_a_rol: 'Mesa de Ayuda L1',
      atendido_por: 'Ing. Carlos Mendoza (Soporte TI L1)',
      aprobado_por: 'Fiorella Gamarra (Admin)',
      rca_causa_raiz: 'Falta de compresión client-side en canvas HTML5 previo a la codificación Base64 en el componente Angular.',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Aplicaciones y BD',
      tipo_cambio_itil: 'Normal (CHN)',
      estado: 'En Proceso',
      componente_afectado: 'Frontend Angular (Vercel) / Compresión de Vouchers',
      ventana_calendarizacion: 'Ventana FSC Próximo Domingo 01:00 AM',
      doc_pase_referencia: 'proyecto-finnova/docs/PASE_A_PRODUCCION.md',
      plan_rollback: 'Revertir a input standard y alertar límite de 2MB.',
      resolucion_tecnica: 'En desarrollo en rama feature/voucher-compressor. MTTA: 35m, En curso dentro de SLA (14h / 24h).',
      fecha_registro: '2026-11-11',
      etiquetas_kb: ['HTTP-413', 'Base64', 'Voucher', 'Yape', 'Angular']
    },
    {
      id_ticket: 'INC-2026-005',
      codigo_jira: 'INC-TI-105',
      titulo: '[P4-BAJO] Desalineación de badge de estado en modal de citas virtuales en resolución 1366x768',
      descripcion: 'En pantallas de laptops con resolución 1366x768 píxeles, la etiqueta de estado de la cita se solapa 4px sobre el botón de enlace de Google Meet.',
      tipo_solicitud: 'Incidente Técnico',
      solicitante_nombre: 'María López (Cliente)',
      solicitante_rol: 'Cliente',
      prioridad: 'Baja',
      severidad_sla: 'P4 - Bajo',
      urgencia: 'Baja',
      impacto: 'Individual (Usuario/Cliente)',
      codigo_error: 'UI_CSS_OVERFLOW_DESKTOP',
      entorno: 'Producción',
      pasos_reproducir: '1. Abrir modal de detalle de cita en navegador con viewport de 1366x768.\n2. Observar solapamiento leve en esquina superior derecha.',
      stack_trace_logs: 'N/A - Incidente Cosmético Frontend CSS Flexbox',
      solucion_temporal_workaround: 'Ajustar zoom de visualización al 90% en el navegador.',
      mtta_sla_min: 480,
      mttr_sla_horas: 72,
      cumplimiento_sla: 'Dentro de SLA',
      asignado_a_rol: 'Mesa de Ayuda L1',
      atendido_por: 'Ing. Carlos Mendoza (Soporte TI L1)',
      aprobado_por: 'Fiorella Gamarra (Admin)',
      rca_causa_raiz: 'Falta de clase responsive d-flex flex-wrap gap-2 en el contenedor del modal de citas.',
      aplica_cambio: 'No Aplica (Soporte Directo)',
      dimension_tecnica: 'N/A - Mesa de Ayuda',
      tipo_cambio_itil: 'No Aplica',
      estado: 'Abierto',
      componente_afectado: 'Frontend Angular / Módulo de Citas',
      ventana_calendarizacion: 'Pase menor en Sprint regular',
      doc_pase_referencia: 'docs/PASE_A_PRODUCCION.md',
      plan_rollback: 'N/A - Cambio cosmético.',
      resolucion_tecnica: 'Catalogado en backlog cosmético. MTTA: 1.5h, SLA de 72h holgadamente cumplido.',
      fecha_registro: '2026-11-12',
      etiquetas_kb: ['UI', 'CSS', 'Responsive', 'Citas']
    },
    // DIMENSIÓN 1: INFRAESTRUCTURA (3 Cambios: 1 Completado, 1 En Proceso, 1 Abierto)
    {
      id_ticket: 'RFC-2026-001',
      codigo_jira: 'FCC-101',
      titulo: '[CHE01] Configuración de trust proxy en Render y calibración de Rate Limiting',
      descripcion: 'Ajuste crítico en server.js (app.set("trust proxy", 1)) para identificar la IP real detrás del balanceador de Render Cloud y evitar bloqueos masivos HTTP 429 en /api/auth/login.',
      tipo_solicitud: 'Incidente Técnico',
      solicitante_nombre: 'Fiorella Gamarra',
      solicitante_rol: 'Administrador',
      prioridad: 'Crítica',
      severidad_sla: 'P1 - Crítico',
      urgencia: 'Crítica',
      impacto: 'Global (Toda la Plataforma)',
      codigo_error: 'HTTP 429 Too Many Requests',
      entorno: 'Producción',
      mtta_sla_min: 15,
      mttr_sla_horas: 2,
      cumplimiento_sla: 'Dentro de SLA',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Infraestructura',
      tipo_cambio_itil: 'Emergencia (CHE)',
      estado: 'Completado',
      componente_afectado: 'Backend Express (Render Cloud)',
      ventana_calendarizacion: 'Ejecución Inmediata Hotfix (18/10/2026)',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md#PASE-BE-2026-01',
      plan_rollback: 'Revertir configuración de express-rate-limit y ejecutar Rollback to previous deploy en consola Render (RTO < 3 min).',
      resolucion_tecnica: 'Desplegado exitosamente en producción. Cero errores HTTP 429 en pruebas de concurrencia.',
      fecha_registro: '2026-10-18',
      fecha_cierre: '2026-10-18',
      kb_id: 'KEDB-FIN-004',
      sintoma_detectado: 'Rechazo 429 generalizado tras despliegue inicial detrás del proxy inverso de Render.',
      diagnostico_tecnico: 'Express sin trust proxy asignaba la IP del balanceador Render a todos los clientes.',
      acciones_aplicadas: [
        '1. Inserción de app.set("trust proxy", 1) en backend-finnova/server.js.',
        '2. Recalibración de ventana authLimiter a 15 min / 25 peticiones por IP real.',
        '3. Validación de cabecera X-RateLimit-Remaining en respuesta HTTP.'
      ],
      comandos_ejecutados: 'curl -I https://backend-finnova.onrender.com/api/health',
      archivos_modificados: 'backend-finnova/server.js',
      validacion_post_cierre: 'Smoke test multi-IP aprobado con 0 falsos positivos 429.',
      lecciones_aprendidas: 'Incluir verificación de trust proxy en el checklist de todo microservicio Express detrás de PaaS/CDN.',
      tiempo_mtta_real_min: 9,
      tiempo_mttr_real_horas: 0.6,
      etiquetas_kb: ['Render', 'Express', 'trust-proxy', 'HTTP-429', 'CHE'],
      publicado_kb: true,
      veces_reutilizada: 2
    },
    {
      id_ticket: 'RFC-2026-002',
      codigo_jira: 'FCC-102',
      titulo: '[CHN01] Optimización de Pool de Conexiones SSL/TLS hacia TiDB Cloud AWS',
      descripcion: 'Ajuste de parámetros connectionLimit: 10, waitForConnections: true y cifrado TLS forzado (rejectUnauthorized: false) en src/config/db.js para estabilizar latencia entre Render y AWS.',
      tipo_solicitud: 'Requerimiento de Cambio',
      solicitante_nombre: 'Fiorella Gamarra',
      solicitante_rol: 'Administrador',
      prioridad: 'Alta',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Infraestructura',
      tipo_cambio_itil: 'Normal (CHN)',
      estado: 'En Proceso',
      componente_afectado: 'TiDB Cloud Serverless / Render',
      ventana_calendarizacion: 'Ventana Domingos 01:00 AM - 03:00 AM (UTC-5)',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md',
      plan_rollback: 'Restaurar variables de entorno DB_SSL y pool por defecto en consola de Render.',
      resolucion_tecnica: 'En pruebas de estrés k6 validando estabilidad de 10 conexiones simultáneas.',
      fecha_registro: '2026-10-25'
    },
    {
      id_ticket: 'RFC-2026-003',
      codigo_jira: 'FCC-103',
      titulo: '[CHS01] Rotación trimestral de JWT_SECRET y endurecimiento de cabeceras Helmet',
      descripcion: 'Renovación programada de la llave criptográfica de firma de tokens JWT en variables de entorno de Render y actualización de políticas Cross-Origin en Helmet.',
      tipo_solicitud: 'Requerimiento de Cambio',
      solicitante_nombre: 'Carlos Mendoza (Seguridad TI)',
      solicitante_rol: 'Administrador',
      prioridad: 'Media',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Infraestructura',
      tipo_cambio_itil: 'Estándar (CHS)',
      estado: 'Abierto',
      componente_afectado: 'Backend Express (Render Cloud)',
      ventana_calendarizacion: 'Domingo 15/11/2026 01:30 AM (UTC-5)',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md',
      plan_rollback: 'Restaurar valor anterior de JWT_SECRET en panel Environment de Render en 1 minuto.',
      resolucion_tecnica: 'Pendiente de inicio de ventana programada.',
      fecha_registro: '2026-11-02'
    },

    // DIMENSIÓN 2: APLICACIONES Y BD (3 Cambios: 1 Completado, 1 En Proceso, 1 Abierto)
    {
      id_ticket: 'RFC-2026-004',
      codigo_jira: 'FCC-104',
      titulo: '[CHN02] Migración de columna id_asesor_preferente y auto-aprovisionamiento Cliente',
      descripcion: 'Alteración de esquema en tabla clientes (id_asesor_preferente) y lógica en solicitudController.js para crear automáticamente el usuario Cliente y enviar credenciales por Nodemailer al validar pago Yape.',
      tipo_solicitud: 'Requerimiento de Cambio',
      solicitante_nombre: 'Fiorella Gamarra',
      solicitante_rol: 'Administrador',
      prioridad: 'Alta',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Aplicaciones y BD',
      tipo_cambio_itil: 'Normal (CHN)',
      estado: 'Completado',
      componente_afectado: 'Base de Datos TiDB + Backend Express + Angular',
      ventana_calendarizacion: 'Ejecutado en Ventana 25/10/2026 01:30 AM',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md#PASE-BE-2026-02',
      plan_rollback: 'Ejecutar script inverso ALTER TABLE clientes DROP COLUMN id_asesor_preferente y git revert del commit.',
      resolucion_tecnica: 'Migración aplicada sin pérdida de datos y validada en producción.',
      fecha_registro: '2026-10-25',
      fecha_cierre: '2026-10-25',
      kb_id: 'KEDB-FIN-005',
      sintoma_detectado: 'Clientes con pago Yape validado no recibían cuenta automática ni asignación de asesor preferente.',
      diagnostico_tecnico: 'La tabla clientes carecía de FK id_asesor_preferente y el controlador no disparaba aprovisionamiento post-validación.',
      acciones_aplicadas: [
        '1. Ejecución idempotente de ALTER TABLE clientes ADD COLUMN id_asesor_preferente INT NULL.',
        '2. Actualización transaccional en solicitudController.js para crear usuario rol=Cliente y despachar correo Nodemailer.',
        '3. Actualización del mapper ApiService.mapBackendClientToFrontend() en Angular.'
      ],
      comandos_ejecutados: 'ALTER TABLE clientes ADD COLUMN id_asesor_preferente INT NULL;\nSELECT id_cliente, nombre_completo, id_asesor_preferente FROM clientes LIMIT 5;',
      archivos_modificados: 'backend-finnova/src/controllers/solicitudController.js | src/app/services/api.service.ts',
      validacion_post_cierre: 'Validación end-to-end de pago Yape creó usuario Cliente y asignó asesor en < 1.1s sin errores SQL.',
      lecciones_aprendidas: 'Toda migración DDL en TiDB debe diseñarse idempotente (IF NOT EXISTS) con script de reversión validado en staging.',
      tiempo_mtta_real_min: 15,
      tiempo_mttr_real_horas: 1.5,
      etiquetas_kb: ['TiDB', 'DDL', 'Migración', 'Nodemailer', 'Clientes'],
      publicado_kb: true,
      veces_reutilizada: 1
    },
    {
      id_ticket: 'RFC-2026-005',
      codigo_jira: 'FCC-105',
      titulo: '[CHN03] Despliegue de Módulo de Mesa de Ayuda y Bandeja de Control de Cambios',
      descripcion: 'Creación de tabla tickets_soporte_cambios en TiDB Cloud, endpoints REST /api/soporte-cambios y componente Angular /dashboard/support-changes para calificar solicitudes y escalarlas a RFC por dimensión.',
      tipo_solicitud: 'Requerimiento de Cambio',
      solicitante_nombre: 'Fiorella Gamarra',
      solicitante_rol: 'Administrador',
      prioridad: 'Alta',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Aplicaciones y BD',
      tipo_cambio_itil: 'Normal (CHN)',
      estado: 'En Proceso',
      componente_afectado: 'Frontend Angular (Vercel) + Backend (Render) + TiDB',
      ventana_calendarizacion: 'Ventana Actual 06/11/2026',
      doc_pase_referencia: 'proyecto-finnova/docs/PASE_A_PRODUCCION.md#PASE-FE-2026-04',
      plan_rollback: 'Instant Rollback en Vercel y DROP TABLE tickets_soporte_cambios si se requiere reversión.',
      resolucion_tecnica: 'En validación funcional e integración con tablero de métricas por dimensión.',
      fecha_registro: '2026-11-06'
    },
    {
      id_ticket: 'RFC-2026-006',
      codigo_jira: 'FCC-106',
      titulo: '[CHN04] Creación de índice compuesto idx_estado_fecha en tabla solicitudes',
      descripcion: 'Optimización DDL en TiDB Cloud agregando índice sobre (estado_atencion, estado_pago, fecha_registro) para acelerar las consultas de reportes de comisiones de brokers.',
      tipo_solicitud: 'Requerimiento de Cambio',
      solicitante_nombre: 'Juan Pérez (Asesor Senior)',
      solicitante_rol: 'Asesor',
      prioridad: 'Media',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Aplicaciones y BD',
      tipo_cambio_itil: 'Normal (CHN)',
      estado: 'Abierto',
      componente_afectado: 'Base de Datos (TiDB Cloud)',
      ventana_calendarizacion: 'Domingo 08/11/2026 02:00 AM (UTC-5)',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md',
      plan_rollback: 'DROP INDEX idx_estado_fecha ON solicitudes;',
      resolucion_tecnica: 'Aprobado técnicamente por CAB, esperando ventana dominical.',
      fecha_registro: '2026-11-05'
    },

    // DIMENSIÓN 3: DOCUMENTACIÓN (3 Cambios: 1 Completado, 1 En Proceso, 1 Abierto)
    {
      id_ticket: 'RFC-2026-007',
      codigo_jira: 'FCC-107',
      titulo: '[CHS02] Publicación de Runbook y Acta de Pase a Producción en repositorios Front y Back',
      descripcion: 'Estandarización y versionamiento del archivo docs/PASE_A_PRODUCCION.md tanto en proyecto-finnova como en backend-finnova con pre-requisitos, comandos CI/CD, smoke tests y plan de rollback.',
      tipo_solicitud: 'Requerimiento de Cambio',
      solicitante_nombre: 'Fiorella Gamarra',
      solicitante_rol: 'Administrador',
      prioridad: 'Alta',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Documentación',
      tipo_cambio_itil: 'Estándar (CHS)',
      estado: 'Completado',
      componente_afectado: 'Repositorios GitHub (Front y Back)',
      ventana_calendarizacion: '06/11/2026 11:00 AM (Ventana Estándar)',
      doc_pase_referencia: 'proyecto-finnova/docs/PASE_A_PRODUCCION.md',
      plan_rollback: 'Revertir commit de documentación vía git revert en rama main.',
      resolucion_tecnica: 'Documentación publicada y vinculada a las actas PASE-FE y PASE-BE.',
      fecha_registro: '2026-11-06',
      fecha_cierre: '2026-11-06',
      kb_id: 'KEDB-FIN-006',
      sintoma_detectado: 'Ausencia de procedimiento estandarizado de pase a producción y rollback entre Vercel y Render.',
      diagnostico_tecnico: 'Los despliegues dependían de pasos manuales no versionados en Git.',
      acciones_aplicadas: [
        '1. Creación de docs/PASE_A_PRODUCCION.md con pre-checks, comandos build AOT y smoke tests.',
        '2. Integración del pipeline CI en .github/workflows/ci.yml con Node 24 y 4GB Heap.'
      ],
      comandos_ejecutados: 'npm run build-prod && git push origin main',
      archivos_modificados: 'docs/PASE_A_PRODUCCION.md | .github/workflows/ci.yml',
      validacion_post_cierre: 'Pipeline GitHub Actions completó build verde y deploy automático en Vercel.',
      lecciones_aprendidas: 'Mantener el Runbook versionado junto al código garantiza RTO < 3 min ante cualquier rollback.',
      tiempo_mtta_real_min: 10,
      tiempo_mttr_real_horas: 1.0,
      etiquetas_kb: ['CI/CD', 'Runbook', 'Rollback', 'Vercel', 'Render'],
      publicado_kb: true,
      veces_reutilizada: 2
    },
    {
      id_ticket: 'RFC-2026-008',
      codigo_jira: 'FCC-108',
      titulo: '[CHS03] Actualización de especificación de endpoints REST y Colección Postman v1.2',
      descripcion: 'Documentación de contratos JSON de entrada/salida para los nuevos endpoints /api/soporte-cambios y /api/solicitudes/:id/validar-pago incluyendo códigos de estado HTTP.',
      tipo_solicitud: 'Requerimiento de Cambio',
      solicitante_nombre: 'Fiorella Gamarra',
      solicitante_rol: 'Administrador',
      prioridad: 'Media',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Documentación',
      tipo_cambio_itil: 'Estándar (CHS)',
      estado: 'En Proceso',
      componente_afectado: 'Swagger / Documentación Técnica API',
      ventana_calendarizacion: 'Jueves 06/11/2026 04:00 PM',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md',
      plan_rollback: 'Restaurar versión v1.1 de la especificación de endpoints en el repositorio.',
      resolucion_tecnica: '85% completado; validando ejemplos de respuesta de métricas por dimensión.',
      fecha_registro: '2026-11-05'
    },
    {
      id_ticket: 'RFC-2026-009',
      codigo_jira: 'FCC-109',
      titulo: '[CHS04] Actualización del Diccionario de Datos Relacional y Diagrama Entidad-Relación',
      descripcion: 'Incorporación formal de las tablas tickets_soporte_cambios y logs_auditoria_seguridad en el diccionario de datos técnico del proyecto Finnova.',
      tipo_solicitud: 'Requerimiento de Cambio',
      solicitante_nombre: 'Ana Torres (Analista QA)',
      solicitante_rol: 'Asesor',
      prioridad: 'Baja',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Documentación',
      tipo_cambio_itil: 'Estándar (CHS)',
      estado: 'Abierto',
      componente_afectado: 'Diccionario de Datos BD Finnova',
      ventana_calendarizacion: 'Martes 10/11/2026 10:00 AM',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md',
      plan_rollback: 'No afecta disponibilidad operativa; reversión documental en Git.',
      resolucion_tecnica: 'Abierto para revisión del DBA.',
      fecha_registro: '2026-11-06'
    },

    // DIMENSIÓN 4: CALENDARIO (3 Cambios: 1 Completado, 1 En Proceso, 1 Abierto)
    {
      id_ticket: 'RFC-2026-010',
      codigo_jira: 'FCC-110',
      titulo: '[CHS05] Programación de Cron Job keepAlive.js (cada 10 min) en horario hábil',
      descripcion: 'Cambio de calendarización automatizada mediante scripts/keepAlive.js que ejecuta pings cada 10 minutos a /api/health entre las 08:00 y 22:00 h para evitar el Cold Start de Render sin consumir horas fuera de turno.',
      tipo_solicitud: 'Requerimiento de Cambio',
      solicitante_nombre: 'Fiorella Gamarra',
      solicitante_rol: 'Administrador',
      prioridad: 'Alta',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Calendario',
      tipo_cambio_itil: 'Estándar (CHS)',
      estado: 'Completado',
      componente_afectado: 'Cronograma Automatizado / scripts/keepAlive.js',
      ventana_calendarizacion: 'Ejecución continua Lunes a Sábado (08:00 - 22:00 h)',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md#PASE-BE-2026-03',
      plan_rollback: 'Detener proceso programado keepAlive.js o ajustar INTERVAL_MS.',
      resolucion_tecnica: 'Activo y verificado. Tiempo de respuesta inicial reducido de 50s a 180ms.',
      fecha_registro: '2026-10-30',
      fecha_cierre: '2026-10-30',
      kb_id: 'KEDB-FIN-007',
      sintoma_detectado: 'Latencia > 50s tras inactividad de 15 min en el servicio backend de Render.',
      diagnostico_tecnico: 'Ausencia de tráfico periódico en horarios valle disparaba suspensión de contenedor.',
      acciones_aplicadas: [
        '1. Programación de ping automático cada 10 min en scripts/keepAlive.js.',
        '2. Refuerzo externo vía GitHub Actions cron (*/15 * * * *) en synthetic-monitor.yml.'
      ],
      comandos_ejecutados: 'node scripts/event-monitor.mjs --once',
      archivos_modificados: 'backend-finnova/scripts/keepAlive.js | .github/workflows/synthetic-monitor.yml',
      validacion_post_cierre: 'Latencia promedio estabilizada en 180ms-250ms durante toda la jornada operativa.',
      lecciones_aprendidas: 'Combinar keep-alive con telemetría de latencia permite detectar degradación antes de un outage.',
      tiempo_mtta_real_min: 12,
      tiempo_mttr_real_horas: 1.0,
      etiquetas_kb: ['Cron', 'KeepAlive', 'Render', 'GitHub-Actions', 'Latencia'],
      publicado_kb: true,
      veces_reutilizada: 3
    },
    {
      id_ticket: 'RFC-2026-011',
      codigo_jira: 'FCC-111',
      titulo: '[CHN05] Reprogramación de Ventana de Mantenimiento Oficial y Respaldo TiDB Cloud',
      descripcion: 'Cambio en el Calendario Oficial de Cambios (FSC): traslado de la ventana de mantenimiento y snapshot completo de base de datos al horario de menor tráfico (Domingos 01:00 AM a 03:00 AM UTC-5).',
      tipo_solicitud: 'Requerimiento de Cambio',
      solicitante_nombre: 'Fiorella Gamarra',
      solicitante_rol: 'Administrador',
      prioridad: 'Media',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Calendario',
      tipo_cambio_itil: 'Normal (CHN)',
      estado: 'En Proceso',
      componente_afectado: 'Calendario FSC / Ventana de Mantenimiento',
      ventana_calendarizacion: 'Domingos 01:00 AM - 03:00 AM (UTC-5)',
      doc_pase_referencia: 'backend-finnova/docs/PASE_A_PRODUCCION.md',
      plan_rollback: 'Retornar al horario previo de mantenimiento (Sábados 11:30 PM).',
      resolucion_tecnica: 'Notificado a asesores y configurado en cronograma de operaciones.',
      fecha_registro: '2026-11-03'
    },
    {
      id_ticket: 'RFC-2026-012',
      codigo_jira: 'FCC-112',
      titulo: '[CHN06] Programación de Periodo de Congelamiento (Code Freeze) por Cierre Contable',
      descripcion: 'Bloqueo programado en calendario de despliegues no críticos desde el 28 al 30 de cada mes para garantizar estabilidad durante la liquidación de comisiones de brokers y conciliación Yape.',
      tipo_solicitud: 'Requerimiento de Cambio',
      solicitante_nombre: 'Fiorella Gamarra',
      solicitante_rol: 'Administrador',
      prioridad: 'Alta',
      aplica_cambio: 'Si Aplica (RFC)',
      dimension_tecnica: 'Calendario',
      tipo_cambio_itil: 'Normal (CHN)',
      estado: 'Abierto',
      componente_afectado: 'Calendario de Releases GitHub / Vercel / Render',
      ventana_calendarizacion: 'Días 28 al 30 de cada mes (00:00 - 23:59 h)',
      doc_pase_referencia: 'proyecto-finnova/docs/PASE_A_PRODUCCION.md',
      plan_rollback: 'Habilitar excepción temporal firmada únicamente por comité eCAB para hotfixes críticos.',
      resolucion_tecnica: 'Programado en el Forward Schedule of Changes (FSC) de Noviembre.',
      fecha_registro: '2026-11-05'
    },

    // SOLICITUDES OPERATIVAS DE MESA DE AYUDA
    {
      id_ticket: 'SRQ-2026-013',
      codigo_jira: 'SRQ-ACC-014',
      titulo: 'Desbloqueo de cuenta de usuario por límite de intentos fallidos (intentos_fallidos >= 5)',
      descripcion: 'El asesor reporta bloqueo preventivo de su cuenta tras 5 intentos fallidos de inicio de sesión. Solicita restablecimiento de acceso según procedimiento PROC-SOL-02.',
      tipo_solicitud: 'Acceso / Credenciales',
      solicitante_nombre: 'Juan Pérez (Asesor)',
      solicitante_rol: 'Asesor',
      prioridad: 'Alta',
      aplica_cambio: 'No Aplica (Soporte Directo)',
      dimension_tecnica: 'N/A - Mesa de Ayuda',
      tipo_cambio_itil: 'No Aplica',
      estado: 'Completado',
      componente_afectado: 'Módulo de Usuarios y Auditoría',
      ventana_calendarizacion: 'Atención Inmediata SLA < 15 min',
      doc_pase_referencia: 'PROC-SOL-02 (Gestión de Solicitudes)',
      plan_rollback: 'N/A - Operación estándar de Mesa de Ayuda.',
      resolucion_tecnica: 'Verificado en logs_auditoria_seguridad. Se limpió intentos_fallidos = 0 y bloqueado_hasta = NULL.',
      fecha_registro: '2026-11-04',
      fecha_cierre: '2026-11-04',
      kb_id: 'KEDB-FIN-008',
      sintoma_detectado: 'HTTP 423 Locked en /api/auth/login: "Cuenta bloqueada temporalmente por intentos fallidos".',
      diagnostico_tecnico: 'Se consultó logs_auditoria_seguridad descartando fuerza bruta externa (misma IP corporativa del asesor).',
      acciones_aplicadas: [
        '1. Verificación de identidad del asesor y auditoría de IP origen en logs_auditoria_seguridad.',
        '2. Ejecución de procedimiento PROC-SOL-02 limpiando intentos_fallidos = 0 y bloqueado_hasta = NULL.',
        '3. Confirmación de login exitoso y rotación preventiva de contraseña.'
      ],
      comandos_ejecutados: 'SELECT id_usuario, correo_electronico, intentos_fallidos, bloqueado_hasta FROM usuarios WHERE correo_electronico = "asesor@finnova.pe";\nUPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id_usuario = 2;',
      archivos_modificados: 'N/A (Operación estándar L1 sobre tabla usuarios)',
      validacion_post_cierre: 'Asesor inició sesión correctamente y JWT emitido con HTTP 200.',
      lecciones_aprendidas: 'Cuando se detecten >= 5 bloqueos en < 5 min desde IPs distintas, escalar como evento de seguridad WARNING/EXCEPTION (posible credential stuffing).',
      tiempo_mtta_real_min: 6,
      tiempo_mttr_real_horas: 0.2,
      etiquetas_kb: ['Auth', 'Desbloqueo', 'HTTP-423', 'PROC-SOL-02', 'L1'],
      publicado_kb: true,
      veces_reutilizada: 6
    },
    {
      id_ticket: 'SRQ-2026-014',
      codigo_jira: 'SRQ-SOP-015',
      titulo: 'Solicitud de evaluación para habilitar recordatorio automático 2h antes de cita virtual',
      descripcion: 'Los clientes solicitan que, además del correo electrónico por Nodemailer, se programe un recordatorio automático previo a la sesión de asesoría.',
      tipo_solicitud: 'Soporte / Mesa de Ayuda',
      solicitante_nombre: 'María López (Cliente)',
      solicitante_rol: 'Cliente',
      prioridad: 'Media',
      aplica_cambio: 'Pendiente Evaluación',
      dimension_tecnica: 'Por Clasificar',
      tipo_cambio_itil: 'No Aplica',
      estado: 'Abierto',
      componente_afectado: 'Módulo de Citas / Notificaciones',
      ventana_calendarizacion: 'Por definir en Comité CAB',
      doc_pase_referencia: 'Pendiente de Calificación en Bandeja',
      plan_rollback: 'Por definir al evaluar si escala a Control de Cambios (RFC).',
      resolucion_tecnica: 'Registrado desde el Formulario de Soporte en espera de calificación del Administrador.',
      fecha_registro: '2026-11-06'
    }
  ];

  private inferSeverityFromPriority(prioridad?: string): { severidad: IncidentSeverity; mtta: number; mttr: number } {
    const p = (prioridad || '').toLowerCase();
    if (p.includes('crít') || p.includes('crit')) return { severidad: 'P1 - Crítico', mtta: 15, mttr: 2 };
    if (p.includes('alta')) return { severidad: 'P2 - Alto', mtta: 30, mttr: 6 };
    if (p.includes('baja')) return { severidad: 'P4 - Bajo', mtta: 480, mttr: 72 };
    return { severidad: 'P3 - Medio', mtta: 120, mttr: 24 };
  }

  private enrichTicketRecord(raw: Partial<SupportChangeTicket>, fallback?: SupportChangeTicket): SupportChangeTicket {
    const base = fallback ? { ...fallback } : ({} as Partial<SupportChangeTicket>);
    const merged: SupportChangeTicket = {
      ...base,
      ...raw,
      id_ticket: raw.id_ticket || base.id_ticket || `INC-2026-${Math.floor(200 + Math.random() * 700)}`,
      codigo_jira: raw.codigo_jira || base.codigo_jira || 'SIN-JIRA',
      titulo: raw.titulo || base.titulo || 'Ticket sin título',
      descripcion: raw.descripcion || base.descripcion || '',
      tipo_solicitud: raw.tipo_solicitud || base.tipo_solicitud || 'Soporte / Mesa de Ayuda',
      solicitante_nombre: raw.solicitante_nombre || base.solicitante_nombre || 'Usuario Finnova',
      solicitante_rol: raw.solicitante_rol || base.solicitante_rol || 'Cliente',
      prioridad: (raw.prioridad || base.prioridad || 'Media') as SupportChangeTicket['prioridad'],
      aplica_cambio: (raw.aplica_cambio || base.aplica_cambio || 'Pendiente Evaluación') as ChangeApplicationFlag,
      dimension_tecnica: (raw.dimension_tecnica || base.dimension_tecnica || 'Por Clasificar') as TechnicalDimension,
      tipo_cambio_itil: (raw.tipo_cambio_itil || base.tipo_cambio_itil || 'No Aplica') as ItilChangeType,
      estado: (raw.estado || base.estado || 'Abierto') as ChangeStatus,
      componente_afectado: raw.componente_afectado || base.componente_afectado || 'Plataforma Finnova',
      ventana_calendarizacion: raw.ventana_calendarizacion || base.ventana_calendarizacion || 'Por definir',
      doc_pase_referencia: raw.doc_pase_referencia || base.doc_pase_referencia || 'docs/PASE_A_PRODUCCION.md',
      plan_rollback: raw.plan_rollback || base.plan_rollback || 'Revertir despliegue en Render/Vercel.',
      resolucion_tecnica: raw.resolucion_tecnica || base.resolucion_tecnica || 'En evaluación.',
      fecha_registro: raw.fecha_registro
        ? String(raw.fecha_registro).split('T')[0]
        : (base.fecha_registro || new Date().toISOString().split('T')[0])
    };

    const isInc =
      merged.tipo_solicitud === 'Incidente Técnico' ||
      merged.id_ticket.startsWith('INC-') ||
      !!merged.severidad_sla;

    if (isInc && !merged.severidad_sla) {
      const inferred = this.inferSeverityFromPriority(merged.prioridad);
      merged.severidad_sla = inferred.severidad;
      merged.mtta_sla_min = merged.mtta_sla_min ?? inferred.mtta;
      merged.mttr_sla_horas = merged.mttr_sla_horas ?? inferred.mttr;
      merged.cumplimiento_sla = merged.cumplimiento_sla || 'Dentro de SLA';
    }

    if (merged.estado === 'Completado' && merged.publicado_kb === undefined && (merged.acciones_aplicadas?.length || merged.rca_causa_raiz || merged.resolucion_tecnica)) {
      merged.publicado_kb = true;
    }

    return merged;
  }

  private getInitialSupportTickets(): SupportChangeTicket[] {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY_SUPPORT);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((t: SupportChangeTicket) => {
            const def = this.DEFAULT_SUPPORT_TICKETS.find(d => d.id_ticket === t.id_ticket || d.codigo_jira === t.codigo_jira);
            return this.enrichTicketRecord(t, def);
          });
        }
      }
      // Migración suave desde v4 si el usuario creó tickets propios antes
      const legacy = localStorage.getItem('finnova_support_changes_v4');
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        if (Array.isArray(parsedLegacy)) {
          const defaultIds = new Set(this.DEFAULT_SUPPORT_TICKETS.map(d => d.id_ticket));
          const customLegacy = parsedLegacy
            .filter((t: SupportChangeTicket) => t.id_ticket && !defaultIds.has(t.id_ticket))
            .map((t: SupportChangeTicket) => this.enrichTicketRecord(t));
          const merged = [...customLegacy, ...this.DEFAULT_SUPPORT_TICKETS];
          this.saveSupportTicketsToStorage(merged);
          return merged;
        }
      }
    } catch {
      // ignore storage error
    }
    return [...this.DEFAULT_SUPPORT_TICKETS];
  }

  private saveSupportTicketsToStorage(tickets: SupportChangeTicket[]) {
    try {
      localStorage.setItem(this.STORAGE_KEY_SUPPORT, JSON.stringify(tickets));
    } catch {
      // ignore storage error
    }
  }

  private supportTicketsSubject = new BehaviorSubject<SupportChangeTicket[]>(
    this.orderTicketsCustomFirst(this.getInitialSupportTickets())
  );
  public supportTickets$: Observable<SupportChangeTicket[]> = this.supportTicketsSubject.asObservable();
  private syncedOfflineTickets = new Set<string>();

  private orderTicketsCustomFirst(tickets: SupportChangeTicket[]): SupportChangeTicket[] {
    const defaultIds = new Set(this.DEFAULT_SUPPORT_TICKETS.map(d => d.id_ticket));
    const custom: SupportChangeTicket[] = [];
    const seeded: SupportChangeTicket[] = [];
    for (const t of tickets) {
      if (t.id_ticket && !defaultIds.has(t.id_ticket)) {
        custom.push(t);
      } else {
        seeded.push(t);
      }
    }
    return [...custom, ...seeded];
  }

  loadSupportTickets(callback?: (err?: any) => void) {
    this.apiService.getSupportChangeTickets().subscribe({
      next: (rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          const defaultIds = new Set(this.DEFAULT_SUPPORT_TICKETS.map(d => d.id_ticket));
          const remoteIds = new Set(rows.map(r => r.id_ticket).filter(Boolean));
          const storedLocal = this.getInitialSupportTickets();
          const currentLocal = this.supportTicketsSubject.value;
          const byId = new Map<string, SupportChangeTicket>();

          // 1. Preservar primero los tickets nuevos/offline (ej. [AUTO-NOC] creados con Render suspendido)
          for (const loc of [...currentLocal, ...storedLocal]) {
            if (loc.id_ticket && !defaultIds.has(loc.id_ticket) && !byId.has(loc.id_ticket)) {
              byId.set(loc.id_ticket, this.enrichTicketRecord(loc));
            }
          }

          // 2. Semilla enriquecida
          for (const def of this.DEFAULT_SUPPORT_TICKETS) {
            if (!byId.has(def.id_ticket)) {
              byId.set(def.id_ticket, { ...def });
            }
          }

          // 3. Preservar ediciones locales sobre tickets semilla (KEDB / cierres)
          for (const loc of [...storedLocal, ...currentLocal]) {
            if (loc.id_ticket && defaultIds.has(loc.id_ticket)) {
              const existing = byId.get(loc.id_ticket);
              byId.set(loc.id_ticket, this.enrichTicketRecord(loc, existing));
            }
          }

          // 4. Fusionar filas del backend SIN destruir tickets offline ni metadatos KEDB
          for (const r of rows) {
            const id = r.id_ticket;
            if (!id) continue;
            const existing =
              byId.get(id) ||
              this.DEFAULT_SUPPORT_TICKETS.find(d => d.id_ticket === id || (r.codigo_jira && d.codigo_jira === r.codigo_jira));

            const cleanRemote: Partial<SupportChangeTicket> = {};
            for (const [k, v] of Object.entries(r)) {
              if (v !== undefined && v !== null && v !== '') {
                (cleanRemote as any)[k] = v;
              }
            }
            byId.set(id, this.enrichTicketRecord(cleanRemote, existing));
          }

          const merged = this.orderTicketsCustomFirst(Array.from(byId.values()));
          this.supportTicketsSubject.next(merged);
          this.saveSupportTicketsToStorage(merged);

          // 5. Sincronizar en segundo plano hacia TiDB Cloud los incidentes creados mientras Render estuvo apagado
          for (const t of merged) {
            if (!defaultIds.has(t.id_ticket) && !remoteIds.has(t.id_ticket) && !this.syncedOfflineTickets.has(t.id_ticket)) {
              this.syncedOfflineTickets.add(t.id_ticket);
              this.apiService.createSupportChangeTicket(t).subscribe({
                error: () => {
                  this.syncedOfflineTickets.delete(t.id_ticket);
                }
              });
            }
          }
        }
        if (callback) callback();
      },
      error: () => {
        const defaultIds = new Set(this.DEFAULT_SUPPORT_TICKETS.map(d => d.id_ticket));
        const byId = new Map<string, SupportChangeTicket>();
        for (const t of [...this.supportTicketsSubject.value, ...this.getInitialSupportTickets()]) {
          if (t.id_ticket && !byId.has(t.id_ticket)) {
            const def = defaultIds.has(t.id_ticket)
              ? this.DEFAULT_SUPPORT_TICKETS.find(d => d.id_ticket === t.id_ticket)
              : undefined;
            byId.set(t.id_ticket, this.enrichTicketRecord(t, def));
          }
        }
        const ordered = this.orderTicketsCustomFirst(Array.from(byId.values()));
        this.supportTicketsSubject.next(ordered);
        this.saveSupportTicketsToStorage(ordered);
        if (callback) callback();
      }
    });
  }

  getSupportTickets(): SupportChangeTicket[] {
    return this.supportTicketsSubject.value;
  }

  getKnowledgeBaseEntries(): SupportChangeTicket[] {
    return this.supportTicketsSubject.value.filter(
      t => t.estado === 'Completado' && (t.publicado_kb !== false)
    );
  }

  findKnowledgeMatch(errorOrSymptom: string): SupportChangeTicket | undefined {
    const q = (errorOrSymptom || '').toLowerCase();
    if (!q) return undefined;
    return this.getKnowledgeBaseEntries().find(kb => {
      const haystack = [
        kb.kb_id,
        kb.codigo_error,
        kb.titulo,
        kb.sintoma_detectado,
        kb.componente_afectado,
        ...(kb.etiquetas_kb || [])
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return q.split(/[\s,:/_-]+/).filter(w => w.length >= 3).some(token => haystack.includes(token));
    });
  }

  incrementKbReuse(id_ticket: string) {
    const current = [...this.supportTicketsSubject.value];
    const idx = current.findIndex(t => t.id_ticket === id_ticket);
    if (idx !== -1) {
      current[idx] = {
        ...current[idx],
        veces_reutilizada: (current[idx].veces_reutilizada || 0) + 1
      };
      this.supportTicketsSubject.next(current);
      this.saveSupportTicketsToStorage(current);
    }
  }

  addSupportTicket(ticketData: Partial<SupportChangeTicket>, callback?: (err?: any) => void): SupportChangeTicket {
    const user = this.authService.getUser();
    const isInc = ticketData.tipo_solicitud === 'Incidente Técnico';
    const isRfc = ticketData.aplica_cambio === 'Si Aplica (RFC)';
    const prefix = isInc ? 'INC' : (isRfc ? 'RFC' : 'SRQ');
    const randomNum = Math.floor(106 + Math.random() * 800);
    const newTicket: SupportChangeTicket = {
      id_ticket: ticketData.id_ticket || `${prefix}-2026-${randomNum}`,
      codigo_jira: ticketData.codigo_jira || (isInc ? `INC-TI-${randomNum}` : (isRfc ? `FCC-${randomNum}` : `SRQ-SOP-${randomNum}`)),
      titulo: ticketData.titulo || 'Nueva Solicitud / Incidente Técnico',
      descripcion: ticketData.descripcion || '',
      tipo_solicitud: ticketData.tipo_solicitud || (isInc ? 'Incidente Técnico' : 'Soporte / Mesa de Ayuda'),
      solicitante_nombre: ticketData.solicitante_nombre || user?.nombre_completo || (this.activeRole === 'Soporte TI' ? 'Ing. Carlos Mendoza (Soporte TI)' : 'Fiorella Gamarra'),
      solicitante_rol: ticketData.solicitante_rol || this.activeRole,
      prioridad: ticketData.prioridad || (isInc ? 'Alta' : 'Media'),
      aplica_cambio: ticketData.aplica_cambio || (isInc ? 'Si Aplica (RFC)' : 'Pendiente Evaluación'),
      dimension_tecnica: ticketData.dimension_tecnica || (isInc ? 'Infraestructura' : 'Por Clasificar'),
      tipo_cambio_itil: ticketData.tipo_cambio_itil || (isInc ? 'Normal (CHN)' : 'No Aplica'),
      estado: ticketData.estado || 'Abierto',
      componente_afectado: ticketData.componente_afectado || 'Plataforma Finnova',
      ventana_calendarizacion: ticketData.ventana_calendarizacion || 'Por definir en Comité CAB',
      doc_pase_referencia: ticketData.doc_pase_referencia || 'docs/PASE_A_PRODUCCION.md',
      plan_rollback: ticketData.plan_rollback || 'Instant Rollback en Vercel / Render ante anomalía en Smoke Test.',
      resolucion_tecnica: ticketData.resolucion_tecnica || 'Registrado en bandeja de incidentes para atención técnica.',
      fecha_registro: new Date().toISOString().split('T')[0],

      // Campos Técnicos Incidentes & SLA
      severidad_sla: ticketData.severidad_sla || (isInc ? 'P2 - Alto' : undefined),
      urgencia: ticketData.urgencia || (isInc ? 'Alta' : undefined),
      impacto: ticketData.impacto || (isInc ? 'Global (Toda la Plataforma)' : undefined),
      codigo_error: ticketData.codigo_error || (isInc ? 'ERR_SYS_ANOMALY' : undefined),
      entorno: ticketData.entorno || 'Producción',
      pasos_reproducir: ticketData.pasos_reproducir || '',
      stack_trace_logs: ticketData.stack_trace_logs || '',
      solucion_temporal_workaround: ticketData.solucion_temporal_workaround || '',
      mtta_sla_min: ticketData.mtta_sla_min || (isInc ? 30 : undefined),
      mttr_sla_horas: ticketData.mttr_sla_horas || (isInc ? 6 : undefined),
      cumplimiento_sla: ticketData.cumplimiento_sla || 'Dentro de SLA',
      asignado_a_rol: ticketData.asignado_a_rol || (isInc ? 'Ingeniero TI L2' : 'Mesa de Ayuda L1'),
      atendido_por: ticketData.atendido_por || (this.activeRole === 'Soporte TI' ? 'Ing. Carlos Mendoza (Soporte TI L2)' : 'Mesa de Ayuda Finnova'),
      aprobado_por: ticketData.aprobado_por || (this.activeRole === 'Administrador' ? 'Fiorella Gamarra (Admin / CAB)' : 'Pendiente de Aprobación CAB'),
      rca_causa_raiz: ticketData.rca_causa_raiz || '',

      // KEDB & Trazabilidad de Evento
      kb_id: ticketData.kb_id,
      sintoma_detectado: ticketData.sintoma_detectado,
      diagnostico_tecnico: ticketData.diagnostico_tecnico,
      acciones_aplicadas: ticketData.acciones_aplicadas,
      comandos_ejecutados: ticketData.comandos_ejecutados,
      archivos_modificados: ticketData.archivos_modificados,
      validacion_post_cierre: ticketData.validacion_post_cierre,
      lecciones_aprendidas: ticketData.lecciones_aprendidas,
      etiquetas_kb: ticketData.etiquetas_kb,
      publicado_kb: ticketData.publicado_kb,
      veces_reutilizada: ticketData.veces_reutilizada || 0,
      evento_origen_id: ticketData.evento_origen_id
    };

    // Actualización optimista inmediata para visibilidad en vivo en bandejas y NOC
    const optimistic = [newTicket, ...this.supportTicketsSubject.value];
    this.supportTicketsSubject.next(optimistic);
    this.saveSupportTicketsToStorage(optimistic);

    this.apiService.createSupportChangeTicket(newTicket).subscribe({
      next: () => {
        this.loadSupportTickets(callback);
      },
      error: () => {
        if (callback) callback();
      }
    });

    return newTicket;
  }

  qualifySupportTicket(id_ticket: string, changes: Partial<SupportChangeTicket>, callback?: (err?: any) => void) {
    const current = [...this.supportTicketsSubject.value];
    const idx = current.findIndex(t => t.id_ticket === id_ticket);
    if (idx !== -1) {
      const updatedTicket: SupportChangeTicket = { ...current[idx], ...changes };
      if (changes.aplica_cambio === 'Si Aplica (RFC)' && updatedTicket.id_ticket.startsWith('SRQ-')) {
        if (!updatedTicket.codigo_jira.startsWith('FCC-')) {
          updatedTicket.codigo_jira = `FCC-${Math.floor(115 + Math.random() * 80)}`;
        }
      }
      if (updatedTicket.estado === 'Completado') {
        updatedTicket.fecha_cierre = updatedTicket.fecha_cierre || new Date().toISOString().split('T')[0];
        if (!updatedTicket.kb_id && updatedTicket.publicado_kb !== false) {
          const kbCount = current.filter(t => t.kb_id).length + 1;
          updatedTicket.kb_id = `KEDB-FIN-${String(kbCount).padStart(3, '0')}`;
        }
      }
      current[idx] = updatedTicket;
      this.supportTicketsSubject.next(current);
      this.saveSupportTicketsToStorage(current);
    }

    this.apiService.qualifySupportChangeTicket(id_ticket, changes).subscribe({
      next: () => {
        this.loadSupportTickets(callback);
      },
      error: () => {
        if (callback) callback();
      }
    });
  }

  deleteSupportTicket(id_ticket: string, callback?: (err?: any) => void) {
    const filtered = this.supportTicketsSubject.value.filter(t => t.id_ticket !== id_ticket);
    this.supportTicketsSubject.next(filtered);
    this.saveSupportTicketsToStorage(filtered);

    this.apiService.deleteSupportChangeTicket(id_ticket).subscribe({
      next: () => {
        if (callback) callback();
      },
      error: () => {
        if (callback) callback();
      }
    });
  }

  resetSupportTicketsToDefault() {
    localStorage.removeItem(this.STORAGE_KEY_SUPPORT);
    this.supportTicketsSubject.next([...this.DEFAULT_SUPPORT_TICKETS]);
  }

  getChangeMetricsByDimension(): DimensionMetricsRow[] {
    const dimensiones: ('Infraestructura' | 'Aplicaciones y BD' | 'Documentación' | 'Calendario')[] = [
      'Infraestructura',
      'Aplicaciones y BD',
      'Documentación',
      'Calendario'
    ];
    const tickets = this.supportTicketsSubject.value;

    return dimensiones.map(dim => {
      const items = tickets.filter(t => t.dimension_tecnica === dim && t.aplica_cambio === 'Si Aplica (RFC)');
      const abiertos = items.filter(t => t.estado === 'Abierto').length;
      const en_proceso = items.filter(t => t.estado === 'En Proceso').length;
      const completados = items.filter(t => t.estado === 'Completado').length;
      const total = items.length;
      const porcentaje_completado = total > 0 ? Math.round((completados / total) * 100) : 0;
      return {
        dimension: dim,
        abiertos,
        en_proceso,
        completados,
        total,
        porcentaje_completado
      };
    });
  }
}
