import 'intl-pluralrules'; // Polyfill para i18next
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
// import * as Localization from 'react-native-localize'; // Temporalmente comentado

const resources = {
  es: {
    translation: {
      common: {
        loading: 'Cargando...',
        error: 'Error',
        success: 'Éxito',
        cancel: 'Cancelar',
        save: 'Guardar',
        delete: 'Eliminar',
        edit: 'Editar',
        close: 'Cerrar',
        confirm: 'Confirmar',
        search: 'Buscar',
      },
      auth: {
        login: 'Iniciar Sesión',
        logout: 'Cerrar Sesión',
        register: 'Registrarse',
        forgotPassword: '¿Olvidaste tu contraseña?',
        email: 'Correo electrónico',
        password: 'Contraseña',
        confirmPassword: 'Confirmar contraseña',
        name: 'Nombre',
        phone: 'Teléfono',
      },
      tabs: {
        news: 'Novedades',
        events: 'Eventos',
        messages: 'Mensajes',
        exitPermissions: 'Salidas',
        reports: 'Boletines',
      },
      news: {
        title: 'Novedades',
        empty: 'No hay novedades',
        urgent: 'URGENTE',
        categories: {
          all: 'Todos',
          academic: 'Académico',
          events: 'Eventos',
          urgent: 'Urgente',
          sports: 'Deportes',
        },
      },
      events: {
        title: 'Eventos',
        empty: 'No hay eventos próximos',
        rsvp: 'Confirmar asistencia',
        attending: 'Asistirás',
        notAttending: 'No asistirás',
        maybe: 'Tal vez',
      },
      messages: {
        title: 'Mensajes',
        empty: 'No tienes mensajes',
        send: 'Enviar',
        typeMessage: 'Escribe un mensaje...',
      },
      permissions: {
        title: 'Cambios de Salida',
        create: 'Solicitar Cambio',
        empty: 'No hay permisos solicitados',
        status: {
          pending: 'Pendiente',
          approved: 'Aprobado',
          rejected: 'Rechazado',
          cancelled: 'Cancelado',
        },
      },
      reports: {
        title: 'Boletines e Informes',
        empty: 'No hay reportes disponibles',
        download: 'Descargar',
        view: 'Ver',
      },
    },
  },
  en: {
    translation: {
      common: {
        loading: 'Loading...',
        error: 'Error',
        success: 'Success',
        cancel: 'Cancel',
        save: 'Save',
        delete: 'Delete',
        edit: 'Edit',
        close: 'Close',
        confirm: 'Confirm',
        search: 'Search',
      },
      auth: {
        login: 'Sign In',
        logout: 'Sign Out',
        register: 'Sign Up',
        forgotPassword: 'Forgot Password?',
        email: 'Email',
        password: 'Password',
        confirmPassword: 'Confirm Password',
        name: 'Name',
        phone: 'Phone',
      },
      tabs: {
        news: 'News',
        events: 'Events',
        messages: 'Messages',
        exitPermissions: 'Exit Permits',
        reports: 'Reports',
      },
      news: {
        title: 'News',
        empty: 'No news available',
        urgent: 'URGENT',
        categories: {
          all: 'All',
          academic: 'Academic',
          events: 'Events',
          urgent: 'Urgent',
          sports: 'Sports',
        },
      },
      events: {
        title: 'Events',
        empty: 'No upcoming events',
        rsvp: 'RSVP',
        attending: 'Attending',
        notAttending: 'Not Attending',
        maybe: 'Maybe',
      },
      messages: {
        title: 'Messages',
        empty: 'No messages',
        send: 'Send',
        typeMessage: 'Type a message...',
      },
      permissions: {
        title: 'Exit Permissions',
        create: 'Request Permission',
        empty: 'No permissions requested',
        status: {
          pending: 'Pending',
          approved: 'Approved',
          rejected: 'Rejected',
          cancelled: 'Cancelled',
        },
      },
      reports: {
        title: 'Reports & Bulletins',
        empty: 'No reports available',
        download: 'Download',
        view: 'View',
      },
    },
  },
};

const languageDetector = {
  type: 'languageDetector' as const,
  async: true,
  detect: (callback: (lang: string) => void) => {
    // const locales = Localization.getLocales();
    // callback(locales[0]?.languageCode || 'es');
    callback('es'); // Por defecto español
  },
  init: () => {},
  cacheUserLanguage: () => {},
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'es',
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
    compatibilityJSON: 'v3', // Soluciona el warning de pluralResolver
  });

export default i18n;