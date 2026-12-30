import Component from './logic.js';
import template from './template.jsx';
import { watchTables } from './Mobile.jsx';

// renderVals() (in logic.js) computes everything the screen shows; template() draws it.
export default class App extends Component {
  componentDidMount() { this.stopTables = watchTables(document.getElementById('root')); }
  componentWillUnmount() { this.stopTables(); }
  render() {
    return template(this.renderVals());
  }
}
