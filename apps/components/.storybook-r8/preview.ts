import "./r8-regular.css";
import type {Preview} from '@storybook/react';
import '../src/tokens/tokens.css';
const preview:Preview={parameters:{layout:'fullscreen',backgrounds:{disable:true},options:{storySort:{order:['R8',['Button',['Try Buttons','Search','Reserve','Review Trip','Confirm Test Payment']]]}}}};export default preview;
