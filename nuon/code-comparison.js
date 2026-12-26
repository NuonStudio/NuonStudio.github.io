// Both pages mount the example before studio.js collects the translatable text.
(() => {
  document.querySelector('#development .switch-title').insertAdjacentHTML('afterend', `
      <div class="binding-preview">
        <button type="button" id="binding-switch" role="switch" aria-checked="true" aria-labelledby="binding-label" aria-describedby="binding-hint">
          <i aria-hidden="true"></i><span aria-hidden="true">ON</span>
          <span id="binding-label" data-i18n="preview" hidden>Interactive preview</span>
        </button>
        <p id="binding-hint" data-i18n="toggleHint">Try the switch. Both examples highlight ON or OFF as you toggle it.</p>
      </div>

      <div class="code-view">
        <div class="code-pane">
          <h3>LVGL 9.6.1 <span data-i18n="callback">C++ · Setup and callback</span></h3>
          <pre><code><span><em>static</em> <em>bool</em> on = <i>true</i>;</span>
<span><em>static</em> <b>lv_obj_t</b> *label;</span>
<span></span>
<span><em>static</em> <em>void</em> <b>update_label</b>() {</span>
<span>	<b>lv_label_set_text</b>(label, on ? <i class="when-on">"ON"</i> : <i class="when-off">"OFF"</i>);</span>
<span>}</span>
<span></span>
<span><em>static</em> <em>void</em> <b>on_change</b>(<b>lv_event_t</b> *e) {</span>
<span>	<b>lv_obj_t</b> *sw = <b>lv_event_get_target_obj</b>(e);</span>
<span>	on = <b>lv_obj_is_checked</b>(sw);</span>
<span>	<b>update_label</b>();</span>
<span>}</span>
<span></span>
<span><em>void</em> <b>init_switch</b>(<b>lv_obj_t</b> *parent) {</span>
<span>	<b>lv_obj_t</b> *row = <b>lv_obj_create</b>(parent);</span>
<span>	<b>lv_obj_remove_style_all</b>(row);</span>
<span>	<b>lv_obj_set_size</b>(row, <i>LV_SIZE_CONTENT</i>,</span>
<span>	                     <i>LV_SIZE_CONTENT</i>);</span>
<span>	<b>lv_obj_set_flex_flow</b>(row, <i>LV_FLEX_FLOW_ROW</i>);</span>
<span>	<b>lv_obj_set_style_pad_column</b>(row, <i>8</i>, <i>0</i>);</span>
<span></span>
<span>	<b>lv_obj_t</b> *sw = <b>lv_switch_create</b>(row);</span>
<span>	label = <b>lv_label_create</b>(row);</span>
<span>	<b>lv_obj_set_checked</b>(sw, on);</span>
<span>	<b>update_label</b>();</span>
<span>	<b>lv_obj_add_event_cb</b>(sw, on_change,</span>
<span>		<i>LV_EVENT_VALUE_CHANGED</i>, <em>nullptr</em>);</span>
<span>}</span></code></pre>
        </div>
        <div class="code-pane nuon-code">
          <h3>Nuon <span data-i18n="binding">Rust · Setup and binding</span></h3>
          <pre><code><span><em>nuon_ui!</em> {</span>
<span>	<em>pub</em> <em>component</em> <b>Toggle</b>(on: <em>bool</em> = <i>true</i>) {</span>
<span>		<b>Row</b>(gap: <i>8</i>) {</span>
<span>			<b>Switch</b>(checked: <em>@bind</em>(on))</span>
<span>			<b>Text</b>(cap: <i>3</i>) {</span>
<span>				<em>@</em>(<em>if</em> on { <i class="when-on">"ON"</i> } <em>else</em> { <i class="when-off">"OFF"</i> })</span>
<span>			}</span>
<span>		}</span>
<span>	}</span>
<span>}</span></code></pre>
        </div>
      </div>
      <p class="snippet-note" data-i18n="snippetNote">Both switches start ON. Both examples include state definition, widget setup and input handling. Library imports and app startup are omitted.</p>`);

  const bindingSwitch = document.querySelector('#binding-switch');
  bindingSwitch.addEventListener('click', () => {
    const on = bindingSwitch.getAttribute('aria-checked') !== 'true';
    bindingSwitch.setAttribute('aria-checked', String(on));
    bindingSwitch.querySelector('span').textContent = on ? 'ON' : 'OFF';
  });
})();
