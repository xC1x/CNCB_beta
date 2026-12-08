"""Set up a local shopping list from Home Assistant's UI."""

from homeassistant import config_entries
import voluptuous as vol

from . import DOMAIN


class EinkaufAlphaConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Only one list per instance; existing YAML stays in place."""

    VERSION = 1

    async def async_step_user(self, user_input=None):
        """Show the setup before creating an entry."""
        if DOMAIN in self.hass.data or self._async_current_entries():
            return self.async_abort(reason="already_configured")
        if user_input is None:
            return self.async_show_form(step_id="user", data_schema=vol.Schema({}))
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        return self.async_create_entry(title="Einkaufsliste Alpha", data={})
