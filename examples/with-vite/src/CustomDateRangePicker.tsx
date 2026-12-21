import { DateRangePicker, useMediaQuery } from 'rsuite';
import 'rsuite/Drawer/styles/index.css';
import 'rsuite/DateRangePicker/styles/index.css';

export default function CustomDateRangePicker() {
  const [compact] = useMediaQuery('(max-width: 640px)');

  return (
    <DateRangePicker
      aria-label="Date range"
      block
      defaultOpen
      editable={false}
      showOneCalendar={compact}
      placement="bottom"
    />
  );
}
