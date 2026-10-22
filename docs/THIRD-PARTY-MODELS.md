# Background remover model and runtime

The HD Background Remover runs inference in the visitor's browser.

- Runtime: [`@huggingface/transformers`](https://github.com/huggingface/transformers.js), Apache-2.0.
- Model weights: [`xrds/isnet-general-onnx-int8`](https://huggingface.co/xrds/isnet-general-onnx-int8), MIT (quantized ISNet general-use model; model card includes attribution and license details).
- Model files are fetched from Hugging Face on first use (about 42 MB) and may be cached by the browser. The image is not sent to Hugging Face or ToolNest.
- Browsers without WebGPU can use the WebAssembly fallback, which may fetch a larger processing runtime as well. The production build currently includes an approximately 27 MB runtime file (about 6.7 MB compressed).
- The output PNG keeps the source dimensions within the 25-megapixel limit. The predicted mask is generated at a lower working resolution and scaled to the source size, so this is a full-size export rather than a promise of pixel-perfect edge detail.

Check the upstream model card and package licenses again before changing model versions or hosting the weights yourself.
