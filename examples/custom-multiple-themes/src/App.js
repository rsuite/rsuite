import React from 'react';
import {
  ButtonToolbar,
  Button,
  CheckboxGroup,
  Checkbox,
  RadioGroup,
  Radio,
  Toggle,
  Slider,
  Input,
  Panel,
  Dropdown
} from 'rsuite';
import themes from '../themes.config';

function changeTheme(name) {
  document.getElementById('theme').href = `./${name}.css`;
}

export default function App() {
  return (
    <main style={{ maxWidth: 640, margin: '20px auto', padding: 16 }}>
      <Dropdown title="Change Theme Color" onSelect={changeTheme}>
        {Object.keys(themes).map(theme => (
          <Dropdown.Item key={theme} eventKey={theme}>
            {theme}
          </Dropdown.Item>
        ))}
      </Dropdown>
      <hr />
      <Panel header={<h3>Preview</h3>} bordered>
        <ButtonToolbar>
          <Button appearance="default">Default</Button>
          <Button appearance="primary">Primary</Button>
          <Button appearance="link">Link</Button>
          <Button appearance="ghost">Ghost</Button>
        </ButtonToolbar>
        <hr />
        <CheckboxGroup name="check" defaultValue={['1', '2']} inline>
          <Checkbox value="1">Javascript</Checkbox>
          <Checkbox value="2">CSS</Checkbox>
          <Checkbox value="3">HTML</Checkbox>
        </CheckboxGroup>
        <hr />
        <RadioGroup name="radio" defaultValue="1" inline>
          <Radio value="1">Front End</Radio>
          <Radio value="2">Back End </Radio>
        </RadioGroup>
        <hr />
        <Input />
        <hr />
        <Toggle defaultChecked />
        <hr />
        <Slider progress defaultValue={50} />
      </Panel>
    </main>
  );
}
