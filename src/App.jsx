import Component from './logic.js';
import template from './template.jsx';
import { watchTables } from './Mobile.jsx';
import { CARDS } from './MobileList.jsx';

// renderVals() (in logic.js) computes everything the screen shows; template() draws it.
export default class App extends Component {
  componentDidMount() {
    this.stopTables = watchTables(document.getElementById('root'));
    this.cards = window.matchMedia(CARDS); this.onCards = () => this.forceUpdate(); // the Cord Blood lists change with it
    this.cards.addEventListener('change', this.onCards);
  }
  componentWillUnmount() { this.stopTables(); this.cards.removeEventListener('change', this.onCards); }
  render() {
    return template(this.renderVals());
  }
}
