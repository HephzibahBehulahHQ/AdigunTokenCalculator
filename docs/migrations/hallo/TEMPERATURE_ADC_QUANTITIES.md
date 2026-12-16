# Temperature and ADC quantities

## Temperature

The existing converter supports Celsius↔Fahrenheit, Kelvin↔Celsius and Kelvin↔Fahrenheit. Old `c` and `f` operation identifiers and their arithmetic remain compatible. New identifiers are `k` (K→°C), `ck` (°C→K), `kf` (K→°F), `fk` (°F→K). Kelvin uses K, never °K.

Each direction shows its input temperature unit, equation and minimum valid input: −273.15 °C, −459.67 °F or 0 K. All six modes reject temperatures below absolute zero, empty/nonfinite inputs and overflowing results. Direction changes clear stale results/errors. Very small nonzero results retain scientific notation rather than appearing as zero. Tab-local drafts survive language changes; Reset restores the original Celsius→Fahrenheit form. No browser storage, remote calculation or new account dependency is introduced.

Definitions: T(K)=T(°C)+273.15; T(°F)=T(°C)×9/5+32. Celsius/Fahrenheit retain their original operation order, including supported extreme finite values. Reference: BIPM SI Brochure, https://www.bipm.org/en/publications/si-brochure .

## ADC definitions

An ideal unipolar N-bit quantizer partitions its input span into 2^N bins: bin width = Vref/2^N. A separate linear endpoint interpolation through code 0→0 V and code (2^N−1)→Vref has spacing Vref/(2^N−1). That interpolation spacing is not the quantizer bin width.

The existing ADC worksheet preserves its bin-width and saturating integer-code outputs and adds an explicitly named endpoint-interpolation readout. For Vref=5 V, N=8 and Vin=2.5 V: bin width=19.53125 mV, code=128, endpoint step≈19.6078431373 mV. At N=1 the distinction is 2500 versus 5000 mV. The displayed bit range is now the existing supported 1–32 range.

The source ADC Resolution relationship uses the endpoint denominator. Its migration must point to the new explicitly named readout, not claim that the old bin-width calculation uses the same equation. Vref and N determine both step readouts; Vin is used for the additional output-code calculation. The model remains ideal and unipolar with a zero-volt lower endpoint.

Both tools retain EN/DE/YO/PCM, both themes, the fixed outer interface and their existing catalogue cards. Validation covers six temperature standards/inverses/absolute-zero bounds, legacy extreme values, tiny nonzero results, invalid input, ADC endpoint/code boundaries and unit distinction. Browser tests exercise four locales, desktop/320px widths, equations/units, invalid-field attribution, stale clearing, language preservation and reset. Required full CI and strict production verification remain unchanged; source entries stay open until release proof.
