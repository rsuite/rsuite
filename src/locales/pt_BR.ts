import type { CalendarLocaleLabels } from './types';
import { ptBR } from 'date-fns/locale/pt-BR';

const DateTimeFormats = {
  sunday: 'Do',
  monday: 'Se',
  tuesday: 'Te',
  wednesday: 'Qu',
  thursday: 'Qu',
  friday: 'Se',
  saturday: 'Sá',
  ok: 'OK',
  today: 'Hoje',
  yesterday: 'Ontem',
  now: 'Agora',
  hours: 'Horas',
  minutes: 'Minutos',
  seconds: 'Segundos',
  formattedMonthPattern: 'MMM, yyyy',
  formattedDayPattern: 'dd MMM, yyyy',
  shortDateFormat: 'dd/MM/yyyy',
  shortTimeFormat: 'HH:mm',
  dateLocale: ptBR as any
};

const Calendar: typeof DateTimeFormats & CalendarLocaleLabels = {
  ...DateTimeFormats,
  previousMonth: 'Mês anterior',
  nextMonth: 'Próximo mês',
  selectMonth: 'Selecionar mês',
  selectTime: 'Selecionar horário'
};

const DatePicker: typeof Calendar & { openPicker?: string } = {
  ...Calendar,
  openPicker: 'Abrir seletor'
};

const Combobox = {
  noResultsText: 'Nenhum resultado encontrado',
  placeholder: 'Selecionar',
  searchPlaceholder: 'Pesquisar',
  checkAll: 'Todos'
};

const CreatableComboBox = {
  ...Combobox,
  newItem: 'Novo item',
  createOption: 'Criar opção "{0}"'
};

export default {
  code: 'pt-BR',
  common: {
    loading: 'Carregando...',
    emptyMessage: 'Nenhum dado encontrado',
    remove: 'Remover',
    clear: 'Limpar'
  },
  Plaintext: {
    unfilled: 'Não preenchido',
    notSelected: 'Não selecionado',
    notUploaded: 'Não carregado'
  },
  Pagination: {
    more: 'Mais',
    prev: 'Anterior',
    next: 'Próximo',
    first: 'Primeiro',
    last: 'Último',
    limit: '{0} / página',
    total: 'Total: {0}',
    skip: 'Ir para{0}'
  },
  DateTimeFormats,
  Calendar,
  DatePicker,
  DateRangePicker: {
    ...DatePicker,
    last7Days: 'Últimos 7 dias'
  },
  Combobox,
  InputPicker: CreatableComboBox,
  TagPicker: CreatableComboBox,
  Uploader: {
    inited: 'Inicializado',
    progress: 'Em progresso',
    error: 'Erro',
    complete: 'Finalizado',
    emptyFile: 'Em branco',
    upload: 'Upload',
    removeFile: 'Remover arquivo'
  },
  CloseButton: {
    closeLabel: 'Fechar'
  },
  Breadcrumb: {
    expandText: 'Mostrar caminho'
  },
  Carousel: {
    carouselRoleDescription: 'carrossel',
    slideRoleDescription: 'slide',
    slidePosition: '{0} de {1}',
    startRotation: 'Iniciar rotação de slides',
    stopRotation: 'Parar rotação de slides',
    selectSlide: 'Escolher slide',
    slideLabel: 'Slide {0} de {1}'
  },
  Toggle: {
    on: 'Ligado',
    off: 'Desligado'
  },
  Dialog: {
    alert: 'Alerta',
    confirm: 'Confirmar',
    ok: 'OK',
    cancel: 'Cancelar'
  }
};
