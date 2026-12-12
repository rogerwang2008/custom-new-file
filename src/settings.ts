import { App, PluginSettingTab, Setting } from 'obsidian';
import { generateFileName } from './naming/generateName.ts';
import { DEFAULT_TEMPLATE } from './naming/template.ts';
import type CustomNewFilePlugin from './main.ts';

export interface CustomNewFileSettings {
	template: string;
}

export const DEFAULT_SETTINGS: CustomNewFileSettings = {
	template: DEFAULT_TEMPLATE,
};

const TOKEN_HINT = 'YYYY YY MM M DD D HH H mm m ss s';

export class CustomNewFileSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private readonly plugin: CustomNewFilePlugin,
	) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		const setting = new Setting(containerEl).setName('File name template').setDesc(TOKEN_HINT);
		const preview = setting.infoEl.createDiv({ cls: 'custom-new-file-preview' });

		const updatePreview = (): void => {
			const name = generateFileName(this.plugin.settings.template, new Date());
			preview.setText(name ? `${name}.md` : '');
		};

		setting.addText((text) =>
			text.setValue(this.plugin.settings.template).onChange(async (value) => {
				this.plugin.settings.template = value;
				await this.plugin.saveSettings();
				updatePreview();
			}),
		);

		updatePreview();
	}
}
