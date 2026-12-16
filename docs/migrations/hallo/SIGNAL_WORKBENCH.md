# Retained signal workbench

The existing `digital-sampling-rate` calculator now includes an alternate interactive signal workbench. The calculator remains the default; the two modes never show duplicate inputs. This retains a useful capability of hallo's technical workbench without retaining its old page wrapper or adding another directory entry. The directory remains 291 calculators.

Sine, square, triangle and sawtooth traces use the selected frequency, amplitude, DC offset and phase. Sample markers use actual sample times. Analytic RMS is waveform-specific and includes DC. This corrects the old fixed-height display and sine-only reference. It models ideal mathematical signals, not hardware acquisition; nonsinusoidal harmonics and undersampling are explained.

Users can edit the display window and vertical range, inspect a pointer/keyboard cursor, and export displayed samples or the SVG. Large sample sets have an explicit display stride; excessive displayed cycles produce an actionable error. Invalid inputs clear prior results and disable exports. All controls and explanations support EN/DE/YO/PCM. Theme and resize observers are disposed when the calculator changes.

Validation: model tests cover values, RMS, sampling times, stride and invalid/unresolved inputs. Browser tests cover both desktop and mobile, four languages, theme, pointer/keyboard cursor, exports, parameter synchronization, returning to native calculation and no outer page overflow. No external requests or new dependencies are introduced.

This completes this particular workbench capability only. The remaining hallo executable-workflow and MegaTools audit is still open; hallo must not be deleted on this evidence alone.
