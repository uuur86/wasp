/**
 * Wasp conditional fields.
 *
 * A field with a show_if option is shown only while the fields it names hold one of the given
 * values. The server renders the right state (WordPress' "hidden" class on the row); this script
 * keeps it right while the form is edited. Hidden fields stay in the form, so their values are
 * saved unchanged.
 *
 * Rules arrive in window.waspShowIf: [ { row: "<row class>", conditions: [ { name, values } ] } ].
 *
 * @package wasp
 * @since 3.2.0
 */
( function () {
	'use strict';

	// Values a named control currently submits. Radios and checkboxes count only when checked.
	function current( name ) {
		var inputs = document.querySelectorAll( 'input, select, textarea' );
		var values = [];

		for ( var i = 0; i < inputs.length; i++ ) {
			var input = inputs[ i ];

			if ( input.name !== name && input.name !== name + '[]' ) {
				continue;
			}

			var type = ( input.type || '' ).toLowerCase();

			if ( type === 'radio' || type === 'checkbox' ) {
				if ( input.checked ) {
					values.push( input.value );
				}
			} else if ( input.tagName === 'SELECT' && input.multiple ) {
				for ( var j = 0; j < input.options.length; j++ ) {
					if ( input.options[ j ].selected ) {
						values.push( input.options[ j ].value );
					}
				}
			} else {
				values.push( input.value );
			}
		}

		return values.length ? values : [ '' ];
	}

	function holds( condition ) {
		var values = current( condition.name );

		for ( var i = 0; i < values.length; i++ ) {
			if ( condition.values.indexOf( String( values[ i ] ) ) !== -1 ) {
				return true;
			}
		}

		return false;
	}

	function apply() {
		var rules = window.waspShowIf || [];

		for ( var i = 0; i < rules.length; i++ ) {
			var rule = rules[ i ];
			var rows = document.getElementsByClassName( rule.row );
			var show = true;

			for ( var j = 0; j < rule.conditions.length && show; j++ ) {
				show = holds( rule.conditions[ j ] );
			}

			for ( var k = 0; k < rows.length; k++ ) {
				rows[ k ].classList.toggle( 'hidden', ! show );
			}
		}
	}

	document.addEventListener( 'change', apply );
	document.addEventListener( 'input', apply );

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', apply );
	} else {
		apply();
	}
}() );
