[%bs.raw {|require('rsuite/dist/styles/rsuite-default.min.css')|}];
[@bs.val] external document: Js.t({..}) = "document";

let style = document##createElement("style");
document##head##appendChild(style);
style##innerHTML #= Styles.style;

[@react.component]
let make = () => {
  <div>
    <h1>{ReasonReact.string("Hello React Suite")}</h1>
    <RsuiteUi.ButtonToolbar>
      <RsuiteUi.Button appearance=`primary href="https://rsuitejs.com/guide/usage/">
        {ReasonReact.string("Getting started")}
      </RsuiteUi.Button>
      <RsuiteUi.Button href="https://rsuitejs.com/components/overview/">
        {ReasonReact.string("Components")}
      </RsuiteUi.Button>
    </RsuiteUi.ButtonToolbar>
  </div>
};
