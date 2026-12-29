import Component from './logic.js';
import template from './template.jsx';

// renderVals() (in logic.js) computes everything the screen shows; template() draws it.
export default class App extends Component {
  render() {
    return template(this.renderVals());
  }
}
