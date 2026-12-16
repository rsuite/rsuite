import DefaultPage from '@/components/layout/Page';
import ImportGuide from '@/components/ImportGuide';
import AvatarIcon from '@rsuite/icons/legacy/Avatar';
import EyeCloseIcon from '@rsuite/icons/EyeClose';
import VisibleIcon from '@rsuite/icons/Visible';
import {
  Textarea,
  Form,
  Button,
  ButtonGroup,
  ButtonToolbar,
  CheckboxGroup,
  RadioGroup,
  SegmentedControl,
  Checkbox,
  Radio,
  CheckPicker,
  InputGroup,
  NumberInput,
  PasswordInput,
  Toggle,
  Panel,
  Modal,
  SelectPicker,
  Slider,
  DatePicker,
  DateRangePicker,
  Input,
  TagPicker,
  InputPicker,
  Cascader,
  MultiCascader,
  Message,
  Rate,
  Uploader,
  HStack,
  VStack,
  Box,
  Center,
  Divider
} from 'rsuite';
import { SchemaModel, StringType } from 'rsuite/Schema';

import { mockTreeData, mockTreeDataToString } from '@/utils/mock';

const mockfile = {
  name: 'mock.js',
  content: mockTreeDataToString
};

const inDocsComponents = {
  'import-guide': () => (
    <ImportGuide
      components={['Form']}
      hasCssComponents={[
        'Form',
        'FormStack',
        'FormControl',
        'FormControlLabel',
        'FormErrorMessage',
        'FormErrorSummary',
        'FormHelpText',
        'FormGroup'
      ]}
    />
  )
};

export default function Page() {
  return (
    <DefaultPage
      inDocsComponents={inDocsComponents}
      dependencies={{
        Textarea,
        Form,
        SchemaModel,
        StringType,
        Input,
        InputGroup,
        NumberInput,
        Toggle,
        Button,
        ButtonGroup,
        ButtonToolbar,
        Center,
        CheckboxGroup,
        CheckPicker,
        SelectPicker,
        SegmentedControl,
        RadioGroup,
        Checkbox,
        PasswordInput,
        Panel,
        Radio,
        Modal,
        Slider,
        DatePicker,
        DateRangePicker,
        Divider,
        TagPicker,
        InputPicker,
        Cascader,
        MultiCascader,
        Message,
        Rate,
        Uploader,
        HStack,
        VStack,
        Box,
        mockTreeData,
        EyeCloseIcon,
        VisibleIcon,
        AvatarIcon
      }}
      sandboxFiles={[mockfile]}
    />
  );
}
