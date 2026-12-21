var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// ../v8bench/node_modules/@jitl/quickjs-ffi-types/dist/index.js
var require_dist = __commonJS({
  "../v8bench/node_modules/@jitl/quickjs-ffi-types/dist/index.js"(exports2, module2) {
    "use strict";
    var __defProp = Object.defineProperty;
    var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp = Object.prototype.hasOwnProperty;
    var __export = (target, all) => {
      for (var name in all) __defProp(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps = (to, from, except, desc) => {
      if (from && typeof from == "object" || typeof from == "function") for (let key of __getOwnPropNames2(from)) !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
      return to;
    };
    var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
    var src_exports = {};
    __export(src_exports, { EvalFlags: () => EvalFlags, GetOwnPropertyNamesFlags: () => GetOwnPropertyNamesFlags, IntrinsicsFlags: () => IntrinsicsFlags, IsEqualOp: () => IsEqualOp, JSPromiseStateEnum: () => JSPromiseStateEnum, assertSync: () => assertSync });
    module2.exports = __toCommonJS(src_exports);
    function assertSync(fn) {
      return function(...args) {
        let result = fn(...args);
        if (result && typeof result == "object" && result instanceof Promise) throw new Error("Function unexpectedly returned a Promise");
        return result;
      };
    }
    var EvalFlags = { JS_EVAL_TYPE_GLOBAL: 0, JS_EVAL_TYPE_MODULE: 1, JS_EVAL_TYPE_DIRECT: 2, JS_EVAL_TYPE_INDIRECT: 3, JS_EVAL_TYPE_MASK: 3, JS_EVAL_FLAG_STRICT: 8, JS_EVAL_FLAG_STRIP: 16, JS_EVAL_FLAG_COMPILE_ONLY: 32, JS_EVAL_FLAG_BACKTRACE_BARRIER: 64 };
    var IntrinsicsFlags = { BaseObjects: 1, Date: 2, Eval: 4, StringNormalize: 8, RegExp: 16, RegExpCompiler: 32, JSON: 64, Proxy: 128, MapSet: 256, TypedArrays: 512, Promise: 1024, BigInt: 2048, BigFloat: 4096, BigDecimal: 8192, OperatorOverloading: 16384, BignumExt: 32768 };
    var JSPromiseStateEnum = { Pending: 0, Fulfilled: 1, Rejected: 2 };
    var GetOwnPropertyNamesFlags = { JS_GPN_STRING_MASK: 1, JS_GPN_SYMBOL_MASK: 2, JS_GPN_PRIVATE_MASK: 4, JS_GPN_ENUM_ONLY: 16, JS_GPN_SET_ENUM: 32, QTS_GPN_NUMBER_MASK: 64, QTS_STANDARD_COMPLIANT_NUMBER: 128 };
    var IsEqualOp = { IsStrictlyEqual: 0, IsSameValue: 1, IsSameValueZero: 2 };
  }
});

// ../v8bench/node_modules/quickjs-emscripten-core/dist/index.js
var require_dist2 = __commonJS({
  "../v8bench/node_modules/quickjs-emscripten-core/dist/index.js"(exports2, module2) {
    "use strict";
    var __defProp = Object.defineProperty;
    var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp = Object.prototype.hasOwnProperty;
    var __esm = (fn, res) => function() {
      return fn && (res = (0, fn[__getOwnPropNames2(fn)[0]])(fn = 0)), res;
    };
    var __export = (target, all) => {
      for (var name in all) __defProp(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps = (to, from, except, desc) => {
      if (from && typeof from == "object" || typeof from == "function") for (let key of __getOwnPropNames2(from)) !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
      return to;
    };
    var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
    var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
    function setDebugMode(enabled = true) {
      QTS_DEBUG = enabled;
    }
    function debugLog(...args) {
      QTS_DEBUG && console.log("quickjs-emscripten:", ...args);
    }
    var QTS_DEBUG;
    var init_debug = __esm({ "src/debug.ts"() {
      "use strict";
      QTS_DEBUG = false;
    } });
    var errors_exports = {};
    __export(errors_exports, { QuickJSAsyncifyError: () => QuickJSAsyncifyError, QuickJSAsyncifySuspended: () => QuickJSAsyncifySuspended, QuickJSEmptyGetOwnPropertyNames: () => QuickJSEmptyGetOwnPropertyNames, QuickJSEmscriptenModuleError: () => QuickJSEmscriptenModuleError, QuickJSMemoryLeakDetected: () => QuickJSMemoryLeakDetected, QuickJSNotImplemented: () => QuickJSNotImplemented, QuickJSPromisePending: () => QuickJSPromisePending, QuickJSUnknownIntrinsic: () => QuickJSUnknownIntrinsic, QuickJSUnwrapError: () => QuickJSUnwrapError, QuickJSUseAfterFree: () => QuickJSUseAfterFree, QuickJSWrongOwner: () => QuickJSWrongOwner });
    var QuickJSUnwrapError;
    var QuickJSWrongOwner;
    var QuickJSUseAfterFree;
    var QuickJSNotImplemented;
    var QuickJSAsyncifyError;
    var QuickJSAsyncifySuspended;
    var QuickJSMemoryLeakDetected;
    var QuickJSEmscriptenModuleError;
    var QuickJSUnknownIntrinsic;
    var QuickJSPromisePending;
    var QuickJSEmptyGetOwnPropertyNames;
    var init_errors = __esm({ "src/errors.ts"() {
      "use strict";
      QuickJSUnwrapError = class extends Error {
        constructor(cause, context) {
          let message = typeof cause == "object" && cause && "message" in cause ? String(cause.message) : String(cause);
          super(message);
          this.cause = cause;
          this.context = context;
          this.name = "QuickJSUnwrapError";
        }
      }, QuickJSWrongOwner = class extends Error {
        constructor() {
          super(...arguments);
          this.name = "QuickJSWrongOwner";
        }
      }, QuickJSUseAfterFree = class extends Error {
        constructor() {
          super(...arguments);
          this.name = "QuickJSUseAfterFree";
        }
      }, QuickJSNotImplemented = class extends Error {
        constructor() {
          super(...arguments);
          this.name = "QuickJSNotImplemented";
        }
      }, QuickJSAsyncifyError = class extends Error {
        constructor() {
          super(...arguments);
          this.name = "QuickJSAsyncifyError";
        }
      }, QuickJSAsyncifySuspended = class extends Error {
        constructor() {
          super(...arguments);
          this.name = "QuickJSAsyncifySuspended";
        }
      }, QuickJSMemoryLeakDetected = class extends Error {
        constructor() {
          super(...arguments);
          this.name = "QuickJSMemoryLeakDetected";
        }
      }, QuickJSEmscriptenModuleError = class extends Error {
        constructor() {
          super(...arguments);
          this.name = "QuickJSEmscriptenModuleError";
        }
      }, QuickJSUnknownIntrinsic = class extends TypeError {
        constructor() {
          super(...arguments);
          this.name = "QuickJSUnknownIntrinsic";
        }
      }, QuickJSPromisePending = class extends Error {
        constructor() {
          super(...arguments);
          this.name = "QuickJSPromisePending";
        }
      }, QuickJSEmptyGetOwnPropertyNames = class extends Error {
        constructor() {
          super(...arguments);
          this.name = "QuickJSEmptyGetOwnPropertyNames";
        }
      };
    } });
    function* awaitYield(value) {
      return yield value;
    }
    function awaitYieldOf(generator) {
      return awaitYield(awaitEachYieldedPromise(generator));
    }
    function maybeAsyncFn(that, fn) {
      return (...args) => {
        let generator = fn.call(that, AwaitYield, ...args);
        return awaitEachYieldedPromise(generator);
      };
    }
    function maybeAsync(that, startGenerator) {
      let generator = startGenerator.call(that, AwaitYield);
      return awaitEachYieldedPromise(generator);
    }
    function awaitEachYieldedPromise(gen) {
      function handleNextStep(step) {
        return step.done ? step.value : step.value instanceof Promise ? step.value.then((value) => handleNextStep(gen.next(value)), (error) => handleNextStep(gen.throw(error))) : handleNextStep(gen.next(step.value));
      }
      return handleNextStep(gen.next());
    }
    var AwaitYield;
    var init_asyncify_helpers = __esm({ "src/asyncify-helpers.ts"() {
      "use strict";
      AwaitYield = awaitYield;
      AwaitYield.of = awaitYieldOf;
    } });
    function scopeFinally(scope, blockError) {
      let disposeError;
      try {
        scope.dispose();
      } catch (error) {
        disposeError = error;
      }
      if (blockError && disposeError) throw Object.assign(blockError, { message: `${blockError.message}
 Then, failed to dispose scope: ${disposeError.message}`, disposeError }), blockError;
      if (blockError || disposeError) throw blockError || disposeError;
    }
    function createDisposableArray(items) {
      let array = items ? Array.from(items) : [];
      function disposeAlive() {
        return array.forEach((disposable) => disposable.alive ? disposable.dispose() : void 0);
      }
      function someIsAlive() {
        return array.some((disposable) => disposable.alive);
      }
      return Object.defineProperty(array, SymbolDispose, { configurable: true, enumerable: false, value: disposeAlive }), Object.defineProperty(array, "dispose", { configurable: true, enumerable: false, value: disposeAlive }), Object.defineProperty(array, "alive", { configurable: true, enumerable: false, get: someIsAlive }), array;
    }
    function isDisposable(value) {
      return !!(value && (typeof value == "object" || typeof value == "function") && "alive" in value && typeof value.alive == "boolean" && "dispose" in value && typeof value.dispose == "function");
    }
    var UsingDisposable;
    var SymbolDispose;
    var prototypeAsAny;
    var Lifetime;
    var StaticLifetime;
    var WeakLifetime;
    var Scope;
    var AbstractDisposableResult;
    var DisposableSuccess;
    var DisposableFail;
    var DisposableResult;
    var init_lifetime = __esm({ "src/lifetime.ts"() {
      "use strict";
      init_asyncify_helpers();
      init_debug();
      init_errors();
      UsingDisposable = class {
        [Symbol.dispose]() {
          return this.dispose();
        }
      }, SymbolDispose = Symbol.dispose ?? /* @__PURE__ */ Symbol.for("Symbol.dispose"), prototypeAsAny = UsingDisposable.prototype;
      prototypeAsAny[SymbolDispose] || (prototypeAsAny[SymbolDispose] = function() {
        return this.dispose();
      });
      Lifetime = class _Lifetime extends UsingDisposable {
        constructor(_value, copier, disposer, _owner) {
          super();
          this._value = _value;
          this.copier = copier;
          this.disposer = disposer;
          this._owner = _owner;
          this._alive = true;
          this._constructorStack = QTS_DEBUG ? new Error("Lifetime constructed").stack : void 0;
        }
        get alive() {
          return this._alive;
        }
        get value() {
          return this.assertAlive(), this._value;
        }
        get owner() {
          return this._owner;
        }
        get dupable() {
          return !!this.copier;
        }
        dup() {
          if (this.assertAlive(), !this.copier) throw new Error("Non-dupable lifetime");
          return new _Lifetime(this.copier(this._value), this.copier, this.disposer, this._owner);
        }
        consume(map) {
          this.assertAlive();
          let result = map(this);
          return this.dispose(), result;
        }
        map(map) {
          return this.assertAlive(), map(this);
        }
        tap(fn) {
          return fn(this), this;
        }
        dispose() {
          this.assertAlive(), this.disposer && this.disposer(this._value), this._alive = false;
        }
        assertAlive() {
          if (!this.alive) throw this._constructorStack ? new QuickJSUseAfterFree(`Lifetime not alive
${this._constructorStack}
Lifetime used`) : new QuickJSUseAfterFree("Lifetime not alive");
        }
      }, StaticLifetime = class extends Lifetime {
        constructor(value, owner) {
          super(value, void 0, void 0, owner);
        }
        get dupable() {
          return true;
        }
        dup() {
          return this;
        }
        dispose() {
        }
      }, WeakLifetime = class extends Lifetime {
        constructor(value, copier, disposer, owner) {
          super(value, copier, disposer, owner);
        }
        dispose() {
          this._alive = false;
        }
      };
      Scope = class _Scope extends UsingDisposable {
        constructor() {
          super(...arguments);
          this._disposables = new Lifetime(/* @__PURE__ */ new Set());
          this.manage = (lifetime) => (this._disposables.value.add(lifetime), lifetime);
        }
        static withScope(block) {
          let scope = new _Scope(), blockError;
          try {
            return block(scope);
          } catch (error) {
            throw blockError = error, error;
          } finally {
            scopeFinally(scope, blockError);
          }
        }
        static withScopeMaybeAsync(_this, block) {
          return maybeAsync(void 0, function* (awaited) {
            let scope = new _Scope(), blockError;
            try {
              return yield* awaited.of(block.call(_this, awaited, scope));
            } catch (error) {
              throw blockError = error, error;
            } finally {
              scopeFinally(scope, blockError);
            }
          });
        }
        static async withScopeAsync(block) {
          let scope = new _Scope(), blockError;
          try {
            return await block(scope);
          } catch (error) {
            throw blockError = error, error;
          } finally {
            scopeFinally(scope, blockError);
          }
        }
        get alive() {
          return this._disposables.alive;
        }
        dispose() {
          let lifetimes = Array.from(this._disposables.value.values()).reverse();
          for (let lifetime of lifetimes) lifetime.alive && lifetime.dispose();
          this._disposables.dispose();
        }
      };
      AbstractDisposableResult = class _AbstractDisposableResult extends UsingDisposable {
        static success(value) {
          return new DisposableSuccess(value);
        }
        static fail(error, onUnwrap) {
          return new DisposableFail(error, onUnwrap);
        }
        static is(result) {
          return result instanceof _AbstractDisposableResult;
        }
      }, DisposableSuccess = class extends AbstractDisposableResult {
        constructor(value) {
          super();
          this.value = value;
        }
        get alive() {
          return isDisposable(this.value) ? this.value.alive : true;
        }
        dispose() {
          isDisposable(this.value) && this.value.dispose();
        }
        unwrap() {
          return this.value;
        }
        unwrapOr(_fallback) {
          return this.value;
        }
      }, DisposableFail = class extends AbstractDisposableResult {
        constructor(error, onUnwrap) {
          super();
          this.error = error;
          this.onUnwrap = onUnwrap;
        }
        get alive() {
          return isDisposable(this.error) ? this.error.alive : true;
        }
        dispose() {
          isDisposable(this.error) && this.error.dispose();
        }
        unwrap() {
          throw this.onUnwrap(this), this.error;
        }
        unwrapOr(fallback) {
          return fallback;
        }
      }, DisposableResult = AbstractDisposableResult;
    } });
    var QuickJSDeferredPromise;
    var init_deferred_promise = __esm({ "src/deferred-promise.ts"() {
      "use strict";
      init_lifetime();
      QuickJSDeferredPromise = class extends UsingDisposable {
        constructor(args) {
          super();
          this.resolve = (value) => {
            this.resolveHandle.alive && (this.context.unwrapResult(this.context.callFunction(this.resolveHandle, this.context.undefined, value || this.context.undefined)).dispose(), this.disposeResolvers(), this.onSettled());
          };
          this.reject = (value) => {
            this.rejectHandle.alive && (this.context.unwrapResult(this.context.callFunction(this.rejectHandle, this.context.undefined, value || this.context.undefined)).dispose(), this.disposeResolvers(), this.onSettled());
          };
          this.dispose = () => {
            this.handle.alive && this.handle.dispose(), this.disposeResolvers();
          };
          this.context = args.context, this.owner = args.context.runtime, this.handle = args.promiseHandle, this.settled = new Promise((resolve) => {
            this.onSettled = resolve;
          }), this.resolveHandle = args.resolveHandle, this.rejectHandle = args.rejectHandle;
        }
        get alive() {
          return this.handle.alive || this.resolveHandle.alive || this.rejectHandle.alive;
        }
        disposeResolvers() {
          this.resolveHandle.alive && this.resolveHandle.dispose(), this.rejectHandle.alive && this.rejectHandle.dispose();
        }
      };
    } });
    var ModuleMemory;
    var init_memory = __esm({ "src/memory.ts"() {
      "use strict";
      init_lifetime();
      ModuleMemory = class {
        constructor(module22) {
          this.module = module22;
        }
        toPointerArray(handleArray) {
          let typedArray = new Int32Array(handleArray.map((handle) => handle.value)), numBytes = typedArray.length * typedArray.BYTES_PER_ELEMENT, ptr = this.module._malloc(numBytes);
          return new Uint8Array(this.module.HEAPU8.buffer, ptr, numBytes).set(new Uint8Array(typedArray.buffer)), new Lifetime(ptr, void 0, (ptr2) => this.module._free(ptr2));
        }
        newTypedArray(kind, length) {
          let zeros = new kind(new Array(length).fill(0)), numBytes = zeros.length * zeros.BYTES_PER_ELEMENT, ptr = this.module._malloc(numBytes), typedArray = new kind(this.module.HEAPU8.buffer, ptr, length);
          return typedArray.set(zeros), new Lifetime({ typedArray, ptr }, void 0, (value) => this.module._free(value.ptr));
        }
        newMutablePointerArray(length) {
          return this.newTypedArray(Int32Array, length);
        }
        newHeapCharPointer(string) {
          let strlen = this.module.lengthBytesUTF8(string), dataBytes = strlen + 1, ptr = this.module._malloc(dataBytes);
          return this.module.stringToUTF8(string, ptr, dataBytes), new Lifetime({ ptr, strlen }, void 0, (value) => this.module._free(value.ptr));
        }
        newHeapBufferPointer(buffer) {
          let numBytes = buffer.byteLength, ptr = this.module._malloc(numBytes);
          return this.module.HEAPU8.set(buffer, ptr), new Lifetime({ pointer: ptr, numBytes }, void 0, (value) => this.module._free(value.pointer));
        }
        consumeHeapCharPointer(ptr) {
          let str = this.module.UTF8ToString(ptr);
          return this.module._free(ptr), str;
        }
      };
    } });
    function intrinsicsToFlags(intrinsics) {
      if (!intrinsics) return 0;
      let result = 0;
      for (let [maybeIntrinsicName, enabled] of Object.entries(intrinsics)) {
        if (!(maybeIntrinsicName in import_quickjs_ffi_types.IntrinsicsFlags)) throw new QuickJSUnknownIntrinsic(maybeIntrinsicName);
        enabled && (result |= import_quickjs_ffi_types.IntrinsicsFlags[maybeIntrinsicName]);
      }
      return result;
    }
    function evalOptionsToFlags(evalOptions) {
      if (typeof evalOptions == "number") return evalOptions;
      if (evalOptions === void 0) return 0;
      let { type, strict, strip, compileOnly, backtraceBarrier } = evalOptions, flags = 0;
      return type === "global" && (flags |= import_quickjs_ffi_types.EvalFlags.JS_EVAL_TYPE_GLOBAL), type === "module" && (flags |= import_quickjs_ffi_types.EvalFlags.JS_EVAL_TYPE_MODULE), strict && (flags |= import_quickjs_ffi_types.EvalFlags.JS_EVAL_FLAG_STRICT), strip && (flags |= import_quickjs_ffi_types.EvalFlags.JS_EVAL_FLAG_STRIP), compileOnly && (flags |= import_quickjs_ffi_types.EvalFlags.JS_EVAL_FLAG_COMPILE_ONLY), backtraceBarrier && (flags |= import_quickjs_ffi_types.EvalFlags.JS_EVAL_FLAG_BACKTRACE_BARRIER), flags;
    }
    function getOwnPropertyNamesOptionsToFlags(options) {
      if (typeof options == "number") return options;
      if (options === void 0) return 0;
      let { strings: includeStrings, symbols: includeSymbols, quickjsPrivate: includePrivate, onlyEnumerable, numbers: includeNumbers, numbersAsStrings } = options, flags = 0;
      return includeStrings && (flags |= import_quickjs_ffi_types.GetOwnPropertyNamesFlags.JS_GPN_STRING_MASK), includeSymbols && (flags |= import_quickjs_ffi_types.GetOwnPropertyNamesFlags.JS_GPN_SYMBOL_MASK), includePrivate && (flags |= import_quickjs_ffi_types.GetOwnPropertyNamesFlags.JS_GPN_PRIVATE_MASK), onlyEnumerable && (flags |= import_quickjs_ffi_types.GetOwnPropertyNamesFlags.JS_GPN_ENUM_ONLY), includeNumbers && (flags |= import_quickjs_ffi_types.GetOwnPropertyNamesFlags.QTS_GPN_NUMBER_MASK), numbersAsStrings && (flags |= import_quickjs_ffi_types.GetOwnPropertyNamesFlags.QTS_STANDARD_COMPLIANT_NUMBER), flags;
    }
    function concat(...values) {
      let result = [];
      for (let value of values) value !== void 0 && (result = result.concat(value));
      return result;
    }
    var import_quickjs_ffi_types;
    var UnstableSymbol;
    var DefaultIntrinsics;
    var init_types = __esm({ "src/types.ts"() {
      "use strict";
      import_quickjs_ffi_types = require_dist();
      init_errors();
      UnstableSymbol = /* @__PURE__ */ Symbol("Unstable"), DefaultIntrinsics = Object.freeze({ BaseObjects: true, Date: true, Eval: true, StringNormalize: true, RegExp: true, JSON: true, Proxy: true, MapSet: true, TypedArrays: true, Promise: true });
    } });
    var QuickJSIterator;
    var init_QuickJSIterator = __esm({ "src/QuickJSIterator.ts"() {
      "use strict";
      init_lifetime();
      QuickJSIterator = class extends UsingDisposable {
        constructor(handle, context) {
          super();
          this.handle = handle;
          this.context = context;
          this._isDone = false;
          this.owner = context.runtime;
        }
        [Symbol.iterator]() {
          return this;
        }
        next(value) {
          if (!this.alive || this._isDone) return { done: true, value: void 0 };
          let nextMethod = this._next ?? (this._next = this.context.getProp(this.handle, "next"));
          return this.callIteratorMethod(nextMethod, value);
        }
        return(value) {
          if (!this.alive) return { done: true, value: void 0 };
          let returnMethod = this.context.getProp(this.handle, "return");
          if (returnMethod === this.context.undefined && value === void 0) return this.dispose(), { done: true, value: void 0 };
          let result = this.callIteratorMethod(returnMethod, value);
          return returnMethod.dispose(), this.dispose(), result;
        }
        throw(e) {
          if (!this.alive) return { done: true, value: void 0 };
          let errorHandle = e instanceof Lifetime ? e : this.context.newError(e), throwMethod = this.context.getProp(this.handle, "throw"), result = this.callIteratorMethod(throwMethod, e);
          return errorHandle.alive && errorHandle.dispose(), throwMethod.dispose(), this.dispose(), result;
        }
        get alive() {
          return this.handle.alive;
        }
        dispose() {
          this._isDone = true, this.handle.dispose(), this._next?.dispose();
        }
        callIteratorMethod(method, input) {
          let callResult = input ? this.context.callFunction(method, this.handle, input) : this.context.callFunction(method, this.handle);
          if (callResult.error) return this.dispose(), { value: callResult };
          let done = this.context.getProp(callResult.value, "done").consume((v) => this.context.dump(v));
          if (done) return callResult.value.dispose(), this.dispose(), { done, value: void 0 };
          let value = this.context.getProp(callResult.value, "value");
          return callResult.value.dispose(), { value: DisposableResult.success(value), done };
        }
      };
    } });
    var import_quickjs_ffi_types2;
    var ContextMemory;
    var QuickJSContext;
    var init_context = __esm({ "src/context.ts"() {
      "use strict";
      import_quickjs_ffi_types2 = require_dist();
      init_deferred_promise();
      init_errors();
      init_lifetime();
      init_memory();
      init_types();
      init_QuickJSIterator();
      ContextMemory = class extends ModuleMemory {
        constructor(args) {
          super(args.module);
          this.scope = new Scope();
          this.copyJSValue = (ptr) => this.ffi.QTS_DupValuePointer(this.ctx.value, ptr);
          this.freeJSValue = (ptr) => {
            this.ffi.QTS_FreeValuePointer(this.ctx.value, ptr);
          };
          args.ownedLifetimes?.forEach((lifetime) => this.scope.manage(lifetime)), this.owner = args.owner, this.module = args.module, this.ffi = args.ffi, this.rt = args.rt, this.ctx = this.scope.manage(args.ctx);
        }
        get alive() {
          return this.scope.alive;
        }
        dispose() {
          return this.scope.dispose();
        }
        [Symbol.dispose]() {
          return this.dispose();
        }
        manage(lifetime) {
          return this.scope.manage(lifetime);
        }
        consumeJSCharPointer(ptr) {
          let str = this.module.UTF8ToString(ptr);
          return this.ffi.QTS_FreeCString(this.ctx.value, ptr), str;
        }
        heapValueHandle(ptr) {
          return new Lifetime(ptr, this.copyJSValue, this.freeJSValue, this.owner);
        }
        staticHeapValueHandle(ptr) {
          return this.manage(this.heapValueHandle(ptr)), new StaticLifetime(ptr, this.owner);
        }
      }, QuickJSContext = class extends UsingDisposable {
        constructor(args) {
          super();
          this._undefined = void 0;
          this._null = void 0;
          this._false = void 0;
          this._true = void 0;
          this._global = void 0;
          this._BigInt = void 0;
          this._Symbol = void 0;
          this._SymbolIterator = void 0;
          this._SymbolAsyncIterator = void 0;
          this.fnNextId = -32768;
          this.fnMaps = /* @__PURE__ */ new Map();
          this.cToHostCallbacks = { callFunction: (ctx, this_ptr, argc, argv, fn_id) => {
            if (ctx !== this.ctx.value) throw new Error("QuickJSContext instance received C -> JS call with mismatched ctx");
            let fn = this.getFunction(fn_id);
            if (!fn) throw new Error(`QuickJSContext had no callback with id ${fn_id}`);
            return Scope.withScopeMaybeAsync(this, function* (awaited, scope) {
              let thisHandle = scope.manage(new WeakLifetime(this_ptr, this.memory.copyJSValue, this.memory.freeJSValue, this.runtime)), argHandles = new Array(argc);
              for (let i = 0; i < argc; i++) {
                let ptr = this.ffi.QTS_ArgvGetJSValueConstPointer(argv, i);
                argHandles[i] = scope.manage(new WeakLifetime(ptr, this.memory.copyJSValue, this.memory.freeJSValue, this.runtime));
              }
              try {
                let result = yield* awaited(fn.apply(thisHandle, argHandles));
                if (result) {
                  if ("error" in result && result.error) throw this.runtime.debugLog("throw error", result.error), result.error;
                  let handle = scope.manage(result instanceof Lifetime ? result : result.value);
                  return this.ffi.QTS_DupValuePointer(this.ctx.value, handle.value);
                }
                return 0;
              } catch (error) {
                return this.errorToHandle(error).consume((errorHandle) => this.ffi.QTS_Throw(this.ctx.value, errorHandle.value));
              }
            });
          } };
          this.runtime = args.runtime, this.module = args.module, this.ffi = args.ffi, this.rt = args.rt, this.ctx = args.ctx, this.memory = new ContextMemory({ ...args, owner: this.runtime }), args.callbacks.setContextCallbacks(this.ctx.value, this.cToHostCallbacks), this.dump = this.dump.bind(this), this.getString = this.getString.bind(this), this.getNumber = this.getNumber.bind(this), this.resolvePromise = this.resolvePromise.bind(this), this.uint32Out = this.memory.manage(this.memory.newTypedArray(Uint32Array, 1));
        }
        get alive() {
          return this.memory.alive;
        }
        dispose() {
          this.memory.dispose();
        }
        get undefined() {
          if (this._undefined) return this._undefined;
          let ptr = this.ffi.QTS_GetUndefined();
          return this._undefined = new StaticLifetime(ptr);
        }
        get null() {
          if (this._null) return this._null;
          let ptr = this.ffi.QTS_GetNull();
          return this._null = new StaticLifetime(ptr);
        }
        get true() {
          if (this._true) return this._true;
          let ptr = this.ffi.QTS_GetTrue();
          return this._true = new StaticLifetime(ptr);
        }
        get false() {
          if (this._false) return this._false;
          let ptr = this.ffi.QTS_GetFalse();
          return this._false = new StaticLifetime(ptr);
        }
        get global() {
          if (this._global) return this._global;
          let ptr = this.ffi.QTS_GetGlobalObject(this.ctx.value);
          return this._global = this.memory.staticHeapValueHandle(ptr), this._global;
        }
        newNumber(num) {
          return this.memory.heapValueHandle(this.ffi.QTS_NewFloat64(this.ctx.value, num));
        }
        newString(str) {
          let ptr = this.memory.newHeapCharPointer(str).consume((charHandle) => this.ffi.QTS_NewString(this.ctx.value, charHandle.value.ptr));
          return this.memory.heapValueHandle(ptr);
        }
        newUniqueSymbol(description) {
          let key = (typeof description == "symbol" ? description.description : description) ?? "", ptr = this.memory.newHeapCharPointer(key).consume((charHandle) => this.ffi.QTS_NewSymbol(this.ctx.value, charHandle.value.ptr, 0));
          return this.memory.heapValueHandle(ptr);
        }
        newSymbolFor(key) {
          let description = (typeof key == "symbol" ? key.description : key) ?? "", ptr = this.memory.newHeapCharPointer(description).consume((charHandle) => this.ffi.QTS_NewSymbol(this.ctx.value, charHandle.value.ptr, 1));
          return this.memory.heapValueHandle(ptr);
        }
        getWellKnownSymbol(name) {
          return this._Symbol ?? (this._Symbol = this.memory.manage(this.getProp(this.global, "Symbol"))), this.getProp(this._Symbol, name);
        }
        newBigInt(num) {
          if (!this._BigInt) {
            let bigIntHandle2 = this.getProp(this.global, "BigInt");
            this.memory.manage(bigIntHandle2), this._BigInt = new StaticLifetime(bigIntHandle2.value, this.runtime);
          }
          let bigIntHandle = this._BigInt, asString = String(num);
          return this.newString(asString).consume((handle) => this.unwrapResult(this.callFunction(bigIntHandle, this.undefined, handle)));
        }
        newObject(prototype) {
          prototype && this.runtime.assertOwned(prototype);
          let ptr = prototype ? this.ffi.QTS_NewObjectProto(this.ctx.value, prototype.value) : this.ffi.QTS_NewObject(this.ctx.value);
          return this.memory.heapValueHandle(ptr);
        }
        newArray() {
          let ptr = this.ffi.QTS_NewArray(this.ctx.value);
          return this.memory.heapValueHandle(ptr);
        }
        newArrayBuffer(buffer) {
          let array = new Uint8Array(buffer), handle = this.memory.newHeapBufferPointer(array), ptr = this.ffi.QTS_NewArrayBuffer(this.ctx.value, handle.value.pointer, array.length);
          return this.memory.heapValueHandle(ptr);
        }
        newPromise(value) {
          let deferredPromise = Scope.withScope((scope) => {
            let mutablePointerArray = scope.manage(this.memory.newMutablePointerArray(2)), promisePtr = this.ffi.QTS_NewPromiseCapability(this.ctx.value, mutablePointerArray.value.ptr), promiseHandle = this.memory.heapValueHandle(promisePtr), [resolveHandle, rejectHandle] = Array.from(mutablePointerArray.value.typedArray).map((jsvaluePtr) => this.memory.heapValueHandle(jsvaluePtr));
            return new QuickJSDeferredPromise({ context: this, promiseHandle, resolveHandle, rejectHandle });
          });
          return value && typeof value == "function" && (value = new Promise(value)), value && Promise.resolve(value).then(deferredPromise.resolve, (error) => error instanceof Lifetime ? deferredPromise.reject(error) : this.newError(error).consume(deferredPromise.reject)), deferredPromise;
        }
        newFunction(name, fn) {
          let fnId = ++this.fnNextId;
          return this.setFunction(fnId, fn), this.memory.heapValueHandle(this.ffi.QTS_NewFunction(this.ctx.value, fnId, name));
        }
        newError(error) {
          let errorHandle = this.memory.heapValueHandle(this.ffi.QTS_NewError(this.ctx.value));
          return error && typeof error == "object" ? (error.name !== void 0 && this.newString(error.name).consume((handle) => this.setProp(errorHandle, "name", handle)), error.message !== void 0 && this.newString(error.message).consume((handle) => this.setProp(errorHandle, "message", handle))) : typeof error == "string" ? this.newString(error).consume((handle) => this.setProp(errorHandle, "message", handle)) : error !== void 0 && this.newString(String(error)).consume((handle) => this.setProp(errorHandle, "message", handle)), errorHandle;
        }
        typeof(handle) {
          return this.runtime.assertOwned(handle), this.memory.consumeHeapCharPointer(this.ffi.QTS_Typeof(this.ctx.value, handle.value));
        }
        getNumber(handle) {
          return this.runtime.assertOwned(handle), this.ffi.QTS_GetFloat64(this.ctx.value, handle.value);
        }
        getString(handle) {
          return this.runtime.assertOwned(handle), this.memory.consumeJSCharPointer(this.ffi.QTS_GetString(this.ctx.value, handle.value));
        }
        getSymbol(handle) {
          this.runtime.assertOwned(handle);
          let key = this.memory.consumeJSCharPointer(this.ffi.QTS_GetSymbolDescriptionOrKey(this.ctx.value, handle.value));
          return this.ffi.QTS_IsGlobalSymbol(this.ctx.value, handle.value) ? Symbol.for(key) : Symbol(key);
        }
        getBigInt(handle) {
          this.runtime.assertOwned(handle);
          let asString = this.getString(handle);
          return BigInt(asString);
        }
        getArrayBuffer(handle) {
          this.runtime.assertOwned(handle);
          let len = this.ffi.QTS_GetArrayBufferLength(this.ctx.value, handle.value), ptr = this.ffi.QTS_GetArrayBuffer(this.ctx.value, handle.value);
          if (!ptr) throw new Error("Couldn't allocate memory to get ArrayBuffer");
          return new Lifetime(this.module.HEAPU8.subarray(ptr, ptr + len), void 0, () => this.module._free(ptr));
        }
        getPromiseState(handle) {
          this.runtime.assertOwned(handle);
          let state = this.ffi.QTS_PromiseState(this.ctx.value, handle.value);
          if (state < 0) return { type: "fulfilled", value: handle, notAPromise: true };
          if (state === import_quickjs_ffi_types2.JSPromiseStateEnum.Pending) return { type: "pending", get error() {
            return new QuickJSPromisePending("Cannot unwrap a pending promise");
          } };
          let ptr = this.ffi.QTS_PromiseResult(this.ctx.value, handle.value), result = this.memory.heapValueHandle(ptr);
          if (state === import_quickjs_ffi_types2.JSPromiseStateEnum.Fulfilled) return { type: "fulfilled", value: result };
          if (state === import_quickjs_ffi_types2.JSPromiseStateEnum.Rejected) return { type: "rejected", error: result };
          throw result.dispose(), new Error(`Unknown JSPromiseStateEnum: ${state}`);
        }
        resolvePromise(promiseLikeHandle) {
          this.runtime.assertOwned(promiseLikeHandle);
          let vmResolveResult = Scope.withScope((scope) => {
            let vmPromise = scope.manage(this.getProp(this.global, "Promise")), vmPromiseResolve = scope.manage(this.getProp(vmPromise, "resolve"));
            return this.callFunction(vmPromiseResolve, vmPromise, promiseLikeHandle);
          });
          return vmResolveResult.error ? Promise.resolve(vmResolveResult) : new Promise((resolve) => {
            Scope.withScope((scope) => {
              let resolveHandle = scope.manage(this.newFunction("resolve", (value) => {
                resolve(this.success(value && value.dup()));
              })), rejectHandle = scope.manage(this.newFunction("reject", (error) => {
                resolve(this.fail(error && error.dup()));
              })), promiseHandle = scope.manage(vmResolveResult.value), promiseThenHandle = scope.manage(this.getProp(promiseHandle, "then"));
              this.callFunction(promiseThenHandle, promiseHandle, resolveHandle, rejectHandle).unwrap().dispose();
            });
          });
        }
        isEqual(a, b, equalityType = import_quickjs_ffi_types2.IsEqualOp.IsStrictlyEqual) {
          if (a === b) return true;
          this.runtime.assertOwned(a), this.runtime.assertOwned(b);
          let result = this.ffi.QTS_IsEqual(this.ctx.value, a.value, b.value, equalityType);
          if (result === -1) throw new QuickJSNotImplemented("WASM variant does not expose equality");
          return !!result;
        }
        eq(handle, other) {
          return this.isEqual(handle, other, import_quickjs_ffi_types2.IsEqualOp.IsStrictlyEqual);
        }
        sameValue(handle, other) {
          return this.isEqual(handle, other, import_quickjs_ffi_types2.IsEqualOp.IsSameValue);
        }
        sameValueZero(handle, other) {
          return this.isEqual(handle, other, import_quickjs_ffi_types2.IsEqualOp.IsSameValueZero);
        }
        getProp(handle, key) {
          this.runtime.assertOwned(handle);
          let ptr;
          return typeof key == "number" && key >= 0 ? ptr = this.ffi.QTS_GetPropNumber(this.ctx.value, handle.value, key) : ptr = this.borrowPropertyKey(key).consume((quickJSKey) => this.ffi.QTS_GetProp(this.ctx.value, handle.value, quickJSKey.value)), this.memory.heapValueHandle(ptr);
        }
        getLength(handle) {
          if (this.runtime.assertOwned(handle), !(this.ffi.QTS_GetLength(this.ctx.value, this.uint32Out.value.ptr, handle.value) < 0)) return this.uint32Out.value.typedArray[0];
        }
        getOwnPropertyNames(handle, options = { strings: true, numbersAsStrings: true }) {
          this.runtime.assertOwned(handle), handle.value;
          let flags = getOwnPropertyNamesOptionsToFlags(options);
          if (flags === 0) throw new QuickJSEmptyGetOwnPropertyNames("No options set, will return an empty array");
          return Scope.withScope((scope) => {
            let outPtr = scope.manage(this.memory.newMutablePointerArray(1)), errorPtr = this.ffi.QTS_GetOwnPropertyNames(this.ctx.value, outPtr.value.ptr, this.uint32Out.value.ptr, handle.value, flags);
            if (errorPtr) return this.fail(this.memory.heapValueHandle(errorPtr));
            let len = this.uint32Out.value.typedArray[0], ptr = outPtr.value.typedArray[0], pointerArray = new Uint32Array(this.module.HEAP8.buffer, ptr, len), handles = Array.from(pointerArray).map((ptr2) => this.memory.heapValueHandle(ptr2));
            return this.ffi.QTS_FreeVoidPointer(this.ctx.value, ptr), this.success(createDisposableArray(handles));
          });
        }
        getIterator(iterableHandle) {
          let SymbolIterator = this._SymbolIterator ?? (this._SymbolIterator = this.memory.manage(this.getWellKnownSymbol("iterator")));
          return Scope.withScope((scope) => {
            let methodHandle = scope.manage(this.getProp(iterableHandle, SymbolIterator)), iteratorCallResult = this.callFunction(methodHandle, iterableHandle);
            return iteratorCallResult.error ? iteratorCallResult : this.success(new QuickJSIterator(iteratorCallResult.value, this));
          });
        }
        setProp(handle, key, value) {
          this.runtime.assertOwned(handle), this.borrowPropertyKey(key).consume((quickJSKey) => this.ffi.QTS_SetProp(this.ctx.value, handle.value, quickJSKey.value, value.value));
        }
        defineProp(handle, key, descriptor) {
          this.runtime.assertOwned(handle), Scope.withScope((scope) => {
            let quickJSKey = scope.manage(this.borrowPropertyKey(key)), value = descriptor.value || this.undefined, configurable = !!descriptor.configurable, enumerable = !!descriptor.enumerable, hasValue = !!descriptor.value, get = descriptor.get ? scope.manage(this.newFunction(descriptor.get.name, descriptor.get)) : this.undefined, set = descriptor.set ? scope.manage(this.newFunction(descriptor.set.name, descriptor.set)) : this.undefined;
            this.ffi.QTS_DefineProp(this.ctx.value, handle.value, quickJSKey.value, value.value, get.value, set.value, configurable, enumerable, hasValue);
          });
        }
        callFunction(func, thisVal, ...restArgs) {
          this.runtime.assertOwned(func);
          let args, firstArg = restArgs[0];
          firstArg === void 0 || Array.isArray(firstArg) ? args = firstArg ?? [] : args = restArgs;
          let resultPtr = this.memory.toPointerArray(args).consume((argsArrayPtr) => this.ffi.QTS_Call(this.ctx.value, func.value, thisVal.value, args.length, argsArrayPtr.value)), errorPtr = this.ffi.QTS_ResolveException(this.ctx.value, resultPtr);
          return errorPtr ? (this.ffi.QTS_FreeValuePointer(this.ctx.value, resultPtr), this.fail(this.memory.heapValueHandle(errorPtr))) : this.success(this.memory.heapValueHandle(resultPtr));
        }
        callMethod(thisHandle, key, args = []) {
          return this.getProp(thisHandle, key).consume((func) => this.callFunction(func, thisHandle, args));
        }
        evalCode(code, filename = "eval.js", options) {
          let detectModule = options === void 0 ? 1 : 0, flags = evalOptionsToFlags(options), resultPtr = this.memory.newHeapCharPointer(code).consume((charHandle) => this.ffi.QTS_Eval(this.ctx.value, charHandle.value.ptr, charHandle.value.strlen, filename, detectModule, flags)), errorPtr = this.ffi.QTS_ResolveException(this.ctx.value, resultPtr);
          return errorPtr ? (this.ffi.QTS_FreeValuePointer(this.ctx.value, resultPtr), this.fail(this.memory.heapValueHandle(errorPtr))) : this.success(this.memory.heapValueHandle(resultPtr));
        }
        throw(error) {
          return this.errorToHandle(error).consume((handle) => this.ffi.QTS_Throw(this.ctx.value, handle.value));
        }
        borrowPropertyKey(key) {
          return typeof key == "number" ? this.newNumber(key) : typeof key == "string" ? this.newString(key) : new StaticLifetime(key.value, this.runtime);
        }
        getMemory(rt) {
          if (rt === this.rt.value) return this.memory;
          throw new Error("Private API. Cannot get memory from a different runtime");
        }
        dump(handle) {
          this.runtime.assertOwned(handle);
          let type = this.typeof(handle);
          if (type === "string") return this.getString(handle);
          if (type === "number") return this.getNumber(handle);
          if (type === "bigint") return this.getBigInt(handle);
          if (type === "undefined") return;
          if (type === "symbol") return this.getSymbol(handle);
          let asPromiseState = this.getPromiseState(handle);
          if (asPromiseState.type === "fulfilled" && !asPromiseState.notAPromise) return handle.dispose(), { type: asPromiseState.type, value: asPromiseState.value.consume(this.dump) };
          if (asPromiseState.type === "pending") return handle.dispose(), { type: asPromiseState.type };
          if (asPromiseState.type === "rejected") return handle.dispose(), { type: asPromiseState.type, error: asPromiseState.error.consume(this.dump) };
          let str = this.memory.consumeJSCharPointer(this.ffi.QTS_Dump(this.ctx.value, handle.value));
          try {
            return JSON.parse(str);
          } catch {
            return str;
          }
        }
        unwrapResult(result) {
          if (result.error) {
            let context = "context" in result.error ? result.error.context : this, cause = result.error.consume((error) => this.dump(error));
            if (cause && typeof cause == "object" && typeof cause.message == "string") {
              let { message, name, stack, ...rest } = cause, exception = new QuickJSUnwrapError(cause, context);
              typeof name == "string" && (exception.name = cause.name), exception.message = message;
              let hostStack = exception.stack;
              throw typeof stack == "string" && (exception.stack = `${name}: ${message}
${cause.stack}Host: ${hostStack}`), Object.assign(exception, rest), exception;
            }
            throw new QuickJSUnwrapError(cause);
          }
          return result.value;
        }
        [/* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom")]() {
          return this.alive ? `${this.constructor.name} { ctx: ${this.ctx.value} rt: ${this.rt.value} }` : `${this.constructor.name} { disposed }`;
        }
        getFunction(fn_id) {
          let map_id = fn_id >> 8, fnMap = this.fnMaps.get(map_id);
          if (fnMap) return fnMap.get(fn_id);
        }
        setFunction(fn_id, handle) {
          let map_id = fn_id >> 8, fnMap = this.fnMaps.get(map_id);
          return fnMap || (fnMap = /* @__PURE__ */ new Map(), this.fnMaps.set(map_id, fnMap)), fnMap.set(fn_id, handle);
        }
        errorToHandle(error) {
          return error instanceof Lifetime ? error : this.newError(error);
        }
        encodeBinaryJSON(handle) {
          let ptr = this.ffi.QTS_bjson_encode(this.ctx.value, handle.value);
          return this.memory.heapValueHandle(ptr);
        }
        decodeBinaryJSON(handle) {
          let ptr = this.ffi.QTS_bjson_decode(this.ctx.value, handle.value);
          return this.memory.heapValueHandle(ptr);
        }
        success(value) {
          return DisposableResult.success(value);
        }
        fail(error) {
          return DisposableResult.fail(error, (error2) => this.unwrapResult(error2));
        }
      };
    } });
    var QuickJSRuntime;
    var init_runtime = __esm({ "src/runtime.ts"() {
      "use strict";
      init_asyncify_helpers();
      init_context();
      init_debug();
      init_errors();
      init_lifetime();
      init_memory();
      init_types();
      QuickJSRuntime = class extends UsingDisposable {
        constructor(args) {
          super();
          this.scope = new Scope();
          this.contextMap = /* @__PURE__ */ new Map();
          this._debugMode = false;
          this.cToHostCallbacks = { shouldInterrupt: (rt) => {
            if (rt !== this.rt.value) throw new Error("QuickJSContext instance received C -> JS interrupt with mismatched rt");
            let fn = this.interruptHandler;
            if (!fn) throw new Error("QuickJSContext had no interrupt handler");
            return fn(this) ? 1 : 0;
          }, loadModuleSource: maybeAsyncFn(this, function* (awaited, rt, ctx, moduleName) {
            let moduleLoader = this.moduleLoader;
            if (!moduleLoader) throw new Error("Runtime has no module loader");
            if (rt !== this.rt.value) throw new Error("Runtime pointer mismatch");
            let context = this.contextMap.get(ctx) ?? this.newContext({ contextPointer: ctx });
            try {
              let result = yield* awaited(moduleLoader(moduleName, context));
              if (typeof result == "object" && "error" in result && result.error) throw this.debugLog("cToHostLoadModule: loader returned error", result.error), result.error;
              let moduleSource = typeof result == "string" ? result : "value" in result ? result.value : result;
              return this.memory.newHeapCharPointer(moduleSource).value.ptr;
            } catch (error) {
              return this.debugLog("cToHostLoadModule: caught error", error), context.throw(error), 0;
            }
          }), normalizeModule: maybeAsyncFn(this, function* (awaited, rt, ctx, baseModuleName, moduleNameRequest) {
            let moduleNormalizer = this.moduleNormalizer;
            if (!moduleNormalizer) throw new Error("Runtime has no module normalizer");
            if (rt !== this.rt.value) throw new Error("Runtime pointer mismatch");
            let context = this.contextMap.get(ctx) ?? this.newContext({ contextPointer: ctx });
            try {
              let result = yield* awaited(moduleNormalizer(baseModuleName, moduleNameRequest, context));
              if (typeof result == "object" && "error" in result && result.error) throw this.debugLog("cToHostNormalizeModule: normalizer returned error", result.error), result.error;
              let name = typeof result == "string" ? result : result.value;
              return context.getMemory(this.rt.value).newHeapCharPointer(name).value.ptr;
            } catch (error) {
              return this.debugLog("normalizeModule: caught error", error), context.throw(error), 0;
            }
          }) };
          args.ownedLifetimes?.forEach((lifetime) => this.scope.manage(lifetime)), this.module = args.module, this.memory = new ModuleMemory(this.module), this.ffi = args.ffi, this.rt = args.rt, this.callbacks = args.callbacks, this.scope.manage(this.rt), this.callbacks.setRuntimeCallbacks(this.rt.value, this.cToHostCallbacks), this.executePendingJobs = this.executePendingJobs.bind(this), QTS_DEBUG && this.setDebugMode(true);
        }
        get alive() {
          return this.scope.alive;
        }
        dispose() {
          return this.scope.dispose();
        }
        newContext(options = {}) {
          let intrinsics = intrinsicsToFlags(options.intrinsics), ctx = new Lifetime(options.contextPointer || this.ffi.QTS_NewContext(this.rt.value, intrinsics), void 0, (ctx_ptr) => {
            this.contextMap.delete(ctx_ptr), this.callbacks.deleteContext(ctx_ptr), this.ffi.QTS_FreeContext(ctx_ptr);
          }), context = new QuickJSContext({ module: this.module, ctx, ffi: this.ffi, rt: this.rt, ownedLifetimes: options.ownedLifetimes, runtime: this, callbacks: this.callbacks });
          return this.contextMap.set(ctx.value, context), context;
        }
        setModuleLoader(moduleLoader, moduleNormalizer) {
          this.moduleLoader = moduleLoader, this.moduleNormalizer = moduleNormalizer, this.ffi.QTS_RuntimeEnableModuleLoader(this.rt.value, this.moduleNormalizer ? 1 : 0);
        }
        removeModuleLoader() {
          this.moduleLoader = void 0, this.ffi.QTS_RuntimeDisableModuleLoader(this.rt.value);
        }
        hasPendingJob() {
          return !!this.ffi.QTS_IsJobPending(this.rt.value);
        }
        setInterruptHandler(cb) {
          let prevInterruptHandler = this.interruptHandler;
          this.interruptHandler = cb, prevInterruptHandler || this.ffi.QTS_RuntimeEnableInterruptHandler(this.rt.value);
        }
        removeInterruptHandler() {
          this.interruptHandler && (this.ffi.QTS_RuntimeDisableInterruptHandler(this.rt.value), this.interruptHandler = void 0);
        }
        executePendingJobs(maxJobsToExecute = -1) {
          let ctxPtrOut = this.memory.newMutablePointerArray(1), valuePtr = this.ffi.QTS_ExecutePendingJob(this.rt.value, maxJobsToExecute ?? -1, ctxPtrOut.value.ptr), ctxPtr = ctxPtrOut.value.typedArray[0];
          if (ctxPtrOut.dispose(), ctxPtr === 0) return this.ffi.QTS_FreeValuePointerRuntime(this.rt.value, valuePtr), DisposableResult.success(0);
          let context = this.contextMap.get(ctxPtr) ?? this.newContext({ contextPointer: ctxPtr }), resultValue = context.getMemory(this.rt.value).heapValueHandle(valuePtr);
          if (context.typeof(resultValue) === "number") {
            let executedJobs = context.getNumber(resultValue);
            return resultValue.dispose(), DisposableResult.success(executedJobs);
          } else {
            let error = Object.assign(resultValue, { context });
            return DisposableResult.fail(error, (error2) => context.unwrapResult(error2));
          }
        }
        setMemoryLimit(limitBytes) {
          if (limitBytes < 0 && limitBytes !== -1) throw new Error("Cannot set memory limit to negative number. To unset, pass -1");
          this.ffi.QTS_RuntimeSetMemoryLimit(this.rt.value, limitBytes);
        }
        computeMemoryUsage() {
          let serviceContextMemory = this.getSystemContext().getMemory(this.rt.value);
          return serviceContextMemory.heapValueHandle(this.ffi.QTS_RuntimeComputeMemoryUsage(this.rt.value, serviceContextMemory.ctx.value));
        }
        dumpMemoryUsage() {
          return this.memory.consumeHeapCharPointer(this.ffi.QTS_RuntimeDumpMemoryUsage(this.rt.value));
        }
        setMaxStackSize(stackSize) {
          if (stackSize < 0) throw new Error("Cannot set memory limit to negative number. To unset, pass 0.");
          this.ffi.QTS_RuntimeSetMaxStackSize(this.rt.value, stackSize);
        }
        assertOwned(handle) {
          if (handle.owner && handle.owner.rt !== this.rt) throw new QuickJSWrongOwner(`Handle is not owned by this runtime: ${handle.owner.rt.value} != ${this.rt.value}`);
        }
        setDebugMode(enabled) {
          this._debugMode = enabled, this.ffi.DEBUG && this.rt.alive && this.ffi.QTS_SetDebugLogEnabled(this.rt.value, enabled ? 1 : 0);
        }
        isDebugMode() {
          return this._debugMode;
        }
        debugLog(...msg) {
          this._debugMode && console.log("quickjs-emscripten:", ...msg);
        }
        [/* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom")]() {
          return this.alive ? `${this.constructor.name} { rt: ${this.rt.value} }` : `${this.constructor.name} { disposed }`;
        }
        getSystemContext() {
          return this.context || (this.context = this.scope.manage(this.newContext())), this.context;
        }
      };
    } });
    var module_exports = {};
    __export(module_exports, { QuickJSModuleCallbacks: () => QuickJSModuleCallbacks, QuickJSWASMModule: () => QuickJSWASMModule, applyBaseRuntimeOptions: () => applyBaseRuntimeOptions, applyModuleEvalRuntimeOptions: () => applyModuleEvalRuntimeOptions });
    function applyBaseRuntimeOptions(runtime, options) {
      options.interruptHandler && runtime.setInterruptHandler(options.interruptHandler), options.maxStackSizeBytes !== void 0 && runtime.setMaxStackSize(options.maxStackSizeBytes), options.memoryLimitBytes !== void 0 && runtime.setMemoryLimit(options.memoryLimitBytes);
    }
    function applyModuleEvalRuntimeOptions(runtime, options) {
      options.moduleLoader && runtime.setModuleLoader(options.moduleLoader), options.shouldInterrupt && runtime.setInterruptHandler(options.shouldInterrupt), options.memoryLimitBytes !== void 0 && runtime.setMemoryLimit(options.memoryLimitBytes), options.maxStackSizeBytes !== void 0 && runtime.setMaxStackSize(options.maxStackSizeBytes);
    }
    var QuickJSEmscriptenModuleCallbacks;
    var QuickJSModuleCallbacks;
    var QuickJSWASMModule;
    var init_module = __esm({ "src/module.ts"() {
      "use strict";
      init_debug();
      init_errors();
      init_lifetime();
      init_runtime();
      init_types();
      QuickJSEmscriptenModuleCallbacks = class {
        constructor(args) {
          this.callFunction = args.callFunction, this.shouldInterrupt = args.shouldInterrupt, this.loadModuleSource = args.loadModuleSource, this.normalizeModule = args.normalizeModule;
        }
      }, QuickJSModuleCallbacks = class {
        constructor(module22) {
          this.contextCallbacks = /* @__PURE__ */ new Map();
          this.runtimeCallbacks = /* @__PURE__ */ new Map();
          this.suspendedCount = 0;
          this.cToHostCallbacks = new QuickJSEmscriptenModuleCallbacks({ callFunction: (asyncify, ctx, this_ptr, argc, argv, fn_id) => this.handleAsyncify(asyncify, () => {
            try {
              let vm = this.contextCallbacks.get(ctx);
              if (!vm) throw new Error(`QuickJSContext(ctx = ${ctx}) not found for C function call "${fn_id}"`);
              return vm.callFunction(ctx, this_ptr, argc, argv, fn_id);
            } catch (error) {
              return console.error("[C to host error: returning null]", error), 0;
            }
          }), shouldInterrupt: (asyncify, rt) => this.handleAsyncify(asyncify, () => {
            try {
              let vm = this.runtimeCallbacks.get(rt);
              if (!vm) throw new Error(`QuickJSRuntime(rt = ${rt}) not found for C interrupt`);
              return vm.shouldInterrupt(rt);
            } catch (error) {
              return console.error("[C to host interrupt: returning error]", error), 1;
            }
          }), loadModuleSource: (asyncify, rt, ctx, moduleName) => this.handleAsyncify(asyncify, () => {
            try {
              let runtimeCallbacks = this.runtimeCallbacks.get(rt);
              if (!runtimeCallbacks) throw new Error(`QuickJSRuntime(rt = ${rt}) not found for C module loader`);
              let loadModule = runtimeCallbacks.loadModuleSource;
              if (!loadModule) throw new Error(`QuickJSRuntime(rt = ${rt}) does not support module loading`);
              return loadModule(rt, ctx, moduleName);
            } catch (error) {
              return console.error("[C to host module loader error: returning null]", error), 0;
            }
          }), normalizeModule: (asyncify, rt, ctx, moduleBaseName, moduleName) => this.handleAsyncify(asyncify, () => {
            try {
              let runtimeCallbacks = this.runtimeCallbacks.get(rt);
              if (!runtimeCallbacks) throw new Error(`QuickJSRuntime(rt = ${rt}) not found for C module loader`);
              let normalizeModule = runtimeCallbacks.normalizeModule;
              if (!normalizeModule) throw new Error(`QuickJSRuntime(rt = ${rt}) does not support module loading`);
              return normalizeModule(rt, ctx, moduleBaseName, moduleName);
            } catch (error) {
              return console.error("[C to host module loader error: returning null]", error), 0;
            }
          }) });
          this.module = module22, this.module.callbacks = this.cToHostCallbacks;
        }
        setRuntimeCallbacks(rt, callbacks) {
          this.runtimeCallbacks.set(rt, callbacks);
        }
        deleteRuntime(rt) {
          this.runtimeCallbacks.delete(rt);
        }
        setContextCallbacks(ctx, callbacks) {
          this.contextCallbacks.set(ctx, callbacks);
        }
        deleteContext(ctx) {
          this.contextCallbacks.delete(ctx);
        }
        handleAsyncify(asyncify, fn) {
          if (asyncify) return asyncify.handleSleep((done) => {
            try {
              let result = fn();
              if (!(result instanceof Promise)) {
                debugLog("asyncify.handleSleep: not suspending:", result), done(result);
                return;
              }
              if (this.suspended) throw new QuickJSAsyncifyError(`Already suspended at: ${this.suspended.stack}
Attempted to suspend at:`);
              this.suspended = new QuickJSAsyncifySuspended(`(${this.suspendedCount++})`), debugLog("asyncify.handleSleep: suspending:", this.suspended), result.then((resolvedResult) => {
                this.suspended = void 0, debugLog("asyncify.handleSleep: resolved:", resolvedResult), done(resolvedResult);
              }, (error) => {
                debugLog("asyncify.handleSleep: rejected:", error), console.error("QuickJS: cannot handle error in suspended function", error), this.suspended = void 0;
              });
            } catch (error) {
              throw debugLog("asyncify.handleSleep: error:", error), this.suspended = void 0, error;
            }
          });
          let value = fn();
          if (value instanceof Promise) throw new Error("Promise return value not supported in non-asyncify context.");
          return value;
        }
      };
      QuickJSWASMModule = class {
        constructor(module22, ffi) {
          this.module = module22, this.ffi = ffi, this.callbacks = new QuickJSModuleCallbacks(module22);
        }
        newRuntime(options = {}) {
          let rt = new Lifetime(this.ffi.QTS_NewRuntime(), void 0, (rt_ptr) => {
            this.callbacks.deleteRuntime(rt_ptr), this.ffi.QTS_FreeRuntime(rt_ptr);
          }), runtime = new QuickJSRuntime({ module: this.module, callbacks: this.callbacks, ffi: this.ffi, rt });
          return applyBaseRuntimeOptions(runtime, options), options.moduleLoader && runtime.setModuleLoader(options.moduleLoader), runtime;
        }
        newContext(options = {}) {
          let runtime = this.newRuntime(), context = runtime.newContext({ ...options, ownedLifetimes: concat(runtime, options.ownedLifetimes) });
          return runtime.context = context, context;
        }
        evalCode(code, options = {}) {
          return Scope.withScope((scope) => {
            let vm = scope.manage(this.newContext());
            applyModuleEvalRuntimeOptions(vm.runtime, options);
            let result = vm.evalCode(code, "eval.js");
            if (options.memoryLimitBytes !== void 0 && vm.runtime.setMemoryLimit(-1), result.error) throw vm.dump(scope.manage(result.error));
            return vm.dump(scope.manage(result.value));
          });
        }
        getWasmMemory() {
          let memory = this.module.quickjsEmscriptenInit?.(() => {
          })?.getWasmMemory?.();
          if (!memory) throw new Error("Variant does not support getting WebAssembly.Memory");
          return memory;
        }
        getFFI() {
          return this.ffi;
        }
      };
    } });
    var QuickJSAsyncContext;
    var init_context_asyncify = __esm({ "src/context-asyncify.ts"() {
      "use strict";
      init_context();
      init_types();
      QuickJSAsyncContext = class extends QuickJSContext {
        async evalCodeAsync(code, filename = "eval.js", options) {
          let detectModule = options === void 0 ? 1 : 0, flags = evalOptionsToFlags(options), resultPtr = 0;
          try {
            resultPtr = await this.memory.newHeapCharPointer(code).consume((charHandle) => this.ffi.QTS_Eval_MaybeAsync(this.ctx.value, charHandle.value.ptr, charHandle.value.strlen, filename, detectModule, flags));
          } catch (error) {
            throw this.runtime.debugLog("QTS_Eval_MaybeAsync threw", error), error;
          }
          let errorPtr = this.ffi.QTS_ResolveException(this.ctx.value, resultPtr);
          return errorPtr ? (this.ffi.QTS_FreeValuePointer(this.ctx.value, resultPtr), this.fail(this.memory.heapValueHandle(errorPtr))) : this.success(this.memory.heapValueHandle(resultPtr));
        }
        newAsyncifiedFunction(name, fn) {
          return this.newFunction(name, fn);
        }
      };
    } });
    var QuickJSAsyncRuntime;
    var init_runtime_asyncify = __esm({ "src/runtime-asyncify.ts"() {
      "use strict";
      init_context_asyncify();
      init_runtime();
      init_types();
      init_lifetime();
      QuickJSAsyncRuntime = class extends QuickJSRuntime {
        constructor(args) {
          super(args);
        }
        newContext(options = {}) {
          let intrinsics = intrinsicsToFlags(options.intrinsics), ctx = new Lifetime(this.ffi.QTS_NewContext(this.rt.value, intrinsics), void 0, (ctx_ptr) => {
            this.contextMap.delete(ctx_ptr), this.callbacks.deleteContext(ctx_ptr), this.ffi.QTS_FreeContext(ctx_ptr);
          }), context = new QuickJSAsyncContext({ module: this.module, ctx, ffi: this.ffi, rt: this.rt, ownedLifetimes: [], runtime: this, callbacks: this.callbacks });
          return this.contextMap.set(ctx.value, context), context;
        }
        setModuleLoader(moduleLoader, moduleNormalizer) {
          super.setModuleLoader(moduleLoader, moduleNormalizer);
        }
        setMaxStackSize(stackSize) {
          return super.setMaxStackSize(stackSize);
        }
      };
    } });
    var module_asyncify_exports = {};
    __export(module_asyncify_exports, { QuickJSAsyncWASMModule: () => QuickJSAsyncWASMModule });
    var QuickJSAsyncWASMModule;
    var init_module_asyncify = __esm({ "src/module-asyncify.ts"() {
      "use strict";
      init_errors();
      init_lifetime();
      init_module();
      init_runtime_asyncify();
      QuickJSAsyncWASMModule = class extends QuickJSWASMModule {
        constructor(module22, ffi) {
          super(module22, ffi);
          this.ffi = ffi, this.module = module22;
        }
        newRuntime(options = {}) {
          let rt = new Lifetime(this.ffi.QTS_NewRuntime(), void 0, (rt_ptr) => {
            this.callbacks.deleteRuntime(rt_ptr), this.ffi.QTS_FreeRuntime(rt_ptr);
          }), runtime = new QuickJSAsyncRuntime({ module: this.module, ffi: this.ffi, rt, callbacks: this.callbacks });
          return applyBaseRuntimeOptions(runtime, options), options.moduleLoader && runtime.setModuleLoader(options.moduleLoader), runtime;
        }
        newContext(options = {}) {
          let runtime = this.newRuntime(), lifetimes = options.ownedLifetimes ? options.ownedLifetimes.concat([runtime]) : [runtime], context = runtime.newContext({ ...options, ownedLifetimes: lifetimes });
          return runtime.context = context, context;
        }
        evalCode() {
          throw new QuickJSNotImplemented("QuickJSWASMModuleAsyncify.evalCode: use evalCodeAsync instead");
        }
        evalCodeAsync(code, options) {
          return Scope.withScopeAsync(async (scope) => {
            let vm = scope.manage(this.newContext());
            applyModuleEvalRuntimeOptions(vm.runtime, options);
            let result = await vm.evalCodeAsync(code, "eval.js");
            if (options.memoryLimitBytes !== void 0 && vm.runtime.setMemoryLimit(-1), result.error) throw vm.dump(scope.manage(result.error));
            return vm.dump(scope.manage(result.value));
          });
        }
      };
    } });
    var src_exports = {};
    __export(src_exports, { DefaultIntrinsics: () => DefaultIntrinsics, DisposableFail: () => DisposableFail, DisposableResult: () => DisposableResult, DisposableSuccess: () => DisposableSuccess, Lifetime: () => Lifetime, QuickJSAsyncContext: () => QuickJSAsyncContext, QuickJSAsyncRuntime: () => QuickJSAsyncRuntime, QuickJSAsyncWASMModule: () => QuickJSAsyncWASMModule, QuickJSContext: () => QuickJSContext, QuickJSDeferredPromise: () => QuickJSDeferredPromise, QuickJSRuntime: () => QuickJSRuntime, QuickJSWASMModule: () => QuickJSWASMModule, Scope: () => Scope, StaticLifetime: () => StaticLifetime, TestQuickJSWASMModule: () => TestQuickJSWASMModule, UsingDisposable: () => UsingDisposable, WeakLifetime: () => WeakLifetime, createDisposableArray: () => createDisposableArray, debugLog: () => debugLog, errors: () => errors_exports, isFail: () => isFail, isSuccess: () => isSuccess, memoizePromiseFactory: () => memoizePromiseFactory, newQuickJSAsyncWASMModuleFromVariant: () => newQuickJSAsyncWASMModuleFromVariant, newQuickJSWASMModuleFromVariant: () => newQuickJSWASMModuleFromVariant2, newVariant: () => newVariant, setDebugMode: () => setDebugMode, shouldInterruptAfterDeadline: () => shouldInterruptAfterDeadline });
    module2.exports = __toCommonJS(src_exports);
    __reExport(src_exports, require_dist(), module2.exports);
    init_module();
    init_context();
    init_runtime();
    init_module_asyncify();
    init_runtime_asyncify();
    init_context_asyncify();
    init_errors();
    init_debug();
    async function newQuickJSWASMModuleFromVariant2(variantOrPromise) {
      let variant = smartUnwrap(await variantOrPromise), [wasmModuleLoader, QuickJSFFI2, { QuickJSWASMModule: QuickJSWASMModule2 }] = await Promise.all([variant.importModuleLoader().then(smartUnwrap), variant.importFFI(), Promise.resolve().then(() => (init_module(), module_exports)).then(smartUnwrap)]), wasmModule = await wasmModuleLoader();
      wasmModule.type = "sync";
      let ffi = new QuickJSFFI2(wasmModule);
      return new QuickJSWASMModule2(wasmModule, ffi);
    }
    async function newQuickJSAsyncWASMModuleFromVariant(variantOrPromise) {
      let variant = smartUnwrap(await variantOrPromise), [wasmModuleLoader, QuickJSAsyncFFI, { QuickJSAsyncWASMModule: QuickJSAsyncWASMModule2 }] = await Promise.all([variant.importModuleLoader().then(smartUnwrap), variant.importFFI(), Promise.resolve().then(() => (init_module_asyncify(), module_asyncify_exports)).then(smartUnwrap)]), wasmModule = await wasmModuleLoader();
      wasmModule.type = "async";
      let ffi = new QuickJSAsyncFFI(wasmModule);
      return new QuickJSAsyncWASMModule2(wasmModule, ffi);
    }
    function memoizePromiseFactory(fn) {
      let promise;
      return () => promise ?? (promise = fn());
    }
    function smartUnwrap(val) {
      return val && "default" in val && val.default ? val.default && "default" in val.default && val.default.default ? val.default.default : val.default : val;
    }
    function newVariant(baseVariant, options) {
      return { ...baseVariant, async importModuleLoader() {
        let moduleLoader = smartUnwrap(await baseVariant.importModuleLoader());
        return async function() {
          let moduleLoaderArg = options.emscriptenModule ? { ...options.emscriptenModule } : {}, log = options.log ?? ((...args) => debugLog("newVariant moduleLoader:", ...args)), tapValue = (message, val) => (log(...message, val), val), force = (val) => typeof val == "function" ? val() : val;
          (options.wasmLocation || options.wasmSourceMapLocation || options.locateFile) && (moduleLoaderArg.locateFile = (fileName, relativeTo) => {
            let args = { fileName, relativeTo };
            if (fileName.endsWith(".wasm") && options.wasmLocation !== void 0) return tapValue(["locateFile .wasm: provide wasmLocation", args], options.wasmLocation);
            if (fileName.endsWith(".map")) {
              if (options.wasmSourceMapLocation !== void 0) return tapValue(["locateFile .map: provide wasmSourceMapLocation", args], options.wasmSourceMapLocation);
              if (options.wasmLocation && !options.locateFile) return tapValue(["locateFile .map: infer from wasmLocation", args], options.wasmLocation + ".map");
            }
            return options.locateFile ? tapValue(["locateFile: use provided fn", args], options.locateFile(fileName, relativeTo)) : tapValue(["locateFile: unhandled, passthrough", args], fileName);
          }), options.wasmBinary && (moduleLoaderArg.wasmBinary = await force(options.wasmBinary)), options.wasmMemory && (moduleLoaderArg.wasmMemory = await force(options.wasmMemory));
          let optionsWasmModule = options.wasmModule, modulePromise;
          optionsWasmModule && (moduleLoaderArg.instantiateWasm = async (imports, onSuccess) => {
            modulePromise ?? (modulePromise = Promise.resolve(force(optionsWasmModule)));
            let wasmModule = await modulePromise;
            if (!wasmModule) throw new QuickJSEmscriptenModuleError(`options.wasmModule returned ${String(wasmModule)}`);
            let instance = await WebAssembly.instantiate(wasmModule, imports);
            return onSuccess(instance), instance.exports;
          }), moduleLoaderArg.monitorRunDependencies = (left) => {
            log("monitorRunDependencies:", left);
          }, moduleLoaderArg.quickjsEmscriptenInit = () => newMockExtensions(log);
          let resultPromise = moduleLoader(moduleLoaderArg), extensions = moduleLoaderArg.quickjsEmscriptenInit?.(log);
          if (optionsWasmModule && extensions?.receiveWasmOffsetConverter && !extensions.existingWasmOffsetConverter) {
            let wasmBinary = await force(options.wasmBinary) ?? new ArrayBuffer(0);
            modulePromise ?? (modulePromise = Promise.resolve(force(optionsWasmModule)));
            let wasmModule = await modulePromise;
            if (!wasmModule) throw new QuickJSEmscriptenModuleError(`options.wasmModule returned ${String(wasmModule)}`);
            extensions.receiveWasmOffsetConverter(wasmBinary, wasmModule);
          }
          if (extensions?.receiveSourceMapJSON) {
            let loadedSourceMapData = await force(options.wasmSourceMapData);
            typeof loadedSourceMapData == "string" ? extensions.receiveSourceMapJSON(JSON.parse(loadedSourceMapData)) : loadedSourceMapData ? extensions.receiveSourceMapJSON(loadedSourceMapData) : extensions.receiveSourceMapJSON({ version: 3, names: [], sources: [], mappings: "" });
          }
          return resultPromise;
        };
      } };
    }
    function newMockExtensions(log) {
      let mockMessage = "mock called, emscripten module may not be initialized yet";
      return { mock: true, removeRunDependency(name) {
        log(`${mockMessage}: removeRunDependency called:`, name);
      }, receiveSourceMapJSON(data) {
        log(`${mockMessage}: receiveSourceMapJSON called:`, data);
      }, WasmOffsetConverter: void 0, receiveWasmOffsetConverter(bytes, mod) {
        log(`${mockMessage}: receiveWasmOffsetConverter called:`, bytes, mod);
      } };
    }
    function isSuccess(successOrFail) {
      return !("error" in successOrFail);
    }
    function isFail(successOrFail) {
      return "error" in successOrFail;
    }
    init_lifetime();
    function shouldInterruptAfterDeadline(deadline) {
      let deadlineAsNumber = typeof deadline == "number" ? deadline : deadline.getTime();
      return function() {
        return Date.now() > deadlineAsNumber;
      };
    }
    init_errors();
    init_deferred_promise();
    init_errors();
    init_lifetime();
    var TestQuickJSWASMModule = class {
      constructor(parent) {
        this.parent = parent;
        this.contexts = /* @__PURE__ */ new Set();
        this.runtimes = /* @__PURE__ */ new Set();
      }
      newRuntime(options) {
        let runtime = this.parent.newRuntime({ ...options, ownedLifetimes: [new Lifetime(void 0, void 0, () => this.runtimes.delete(runtime)), ...options?.ownedLifetimes ?? []] });
        return this.runtimes.add(runtime), runtime;
      }
      newContext(options) {
        let context = this.parent.newContext({ ...options, ownedLifetimes: [new Lifetime(void 0, void 0, () => this.contexts.delete(context)), ...options?.ownedLifetimes ?? []] });
        return this.contexts.add(context), context;
      }
      evalCode(code, options) {
        return this.parent.evalCode(code, options);
      }
      disposeAll() {
        let allDisposables = [...this.contexts, ...this.runtimes];
        this.runtimes.clear(), this.contexts.clear(), allDisposables.forEach((d) => {
          d.alive && d.dispose();
        });
      }
      assertNoMemoryAllocated() {
        if (this.getFFI().QTS_RecoverableLeakCheck()) throw new QuickJSMemoryLeakDetected("Leak sanitizer detected un-freed memory");
        if (this.contexts.size > 0) throw new QuickJSMemoryLeakDetected(`${this.contexts.size} contexts leaked`);
        if (this.runtimes.size > 0) throw new QuickJSMemoryLeakDetected(`${this.runtimes.size} runtimes leaked`);
      }
      getWasmMemory() {
        return this.parent.getWasmMemory();
      }
      getFFI() {
        return this.parent.getFFI();
      }
    };
    init_types();
    init_debug();
  }
});

// ../v8bench/node_modules/@jitl/quickjs-wasmfile-release-sync/dist/ffi.js
var require_ffi = __commonJS({
  "../v8bench/node_modules/@jitl/quickjs-wasmfile-release-sync/dist/ffi.js"(exports2, module2) {
    "use strict";
    var __defProp = Object.defineProperty;
    var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
    var __getOwnPropNames2 = Object.getOwnPropertyNames;
    var __hasOwnProp = Object.prototype.hasOwnProperty;
    var __export = (target, all) => {
      for (var name in all) __defProp(target, name, { get: all[name], enumerable: true });
    };
    var __copyProps = (to, from, except, desc) => {
      if (from && typeof from == "object" || typeof from == "function") for (let key of __getOwnPropNames2(from)) !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
      return to;
    };
    var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
    var ffi_exports = {};
    __export(ffi_exports, { QuickJSFFI: () => QuickJSFFI2 });
    module2.exports = __toCommonJS(ffi_exports);
    var QuickJSFFI2 = class {
      constructor(module22) {
        this.module = module22;
        this.DEBUG = false;
        this.QTS_Throw = this.module.cwrap("QTS_Throw", "number", ["number", "number"]);
        this.QTS_NewError = this.module.cwrap("QTS_NewError", "number", ["number"]);
        this.QTS_RuntimeSetMemoryLimit = this.module.cwrap("QTS_RuntimeSetMemoryLimit", null, ["number", "number"]);
        this.QTS_RuntimeComputeMemoryUsage = this.module.cwrap("QTS_RuntimeComputeMemoryUsage", "number", ["number", "number"]);
        this.QTS_RuntimeDumpMemoryUsage = this.module.cwrap("QTS_RuntimeDumpMemoryUsage", "number", ["number"]);
        this.QTS_RecoverableLeakCheck = this.module.cwrap("QTS_RecoverableLeakCheck", "number", []);
        this.QTS_BuildIsSanitizeLeak = this.module.cwrap("QTS_BuildIsSanitizeLeak", "number", []);
        this.QTS_RuntimeSetMaxStackSize = this.module.cwrap("QTS_RuntimeSetMaxStackSize", null, ["number", "number"]);
        this.QTS_GetUndefined = this.module.cwrap("QTS_GetUndefined", "number", []);
        this.QTS_GetNull = this.module.cwrap("QTS_GetNull", "number", []);
        this.QTS_GetFalse = this.module.cwrap("QTS_GetFalse", "number", []);
        this.QTS_GetTrue = this.module.cwrap("QTS_GetTrue", "number", []);
        this.QTS_NewRuntime = this.module.cwrap("QTS_NewRuntime", "number", []);
        this.QTS_FreeRuntime = this.module.cwrap("QTS_FreeRuntime", null, ["number"]);
        this.QTS_NewContext = this.module.cwrap("QTS_NewContext", "number", ["number", "number"]);
        this.QTS_FreeContext = this.module.cwrap("QTS_FreeContext", null, ["number"]);
        this.QTS_FreeValuePointer = this.module.cwrap("QTS_FreeValuePointer", null, ["number", "number"]);
        this.QTS_FreeValuePointerRuntime = this.module.cwrap("QTS_FreeValuePointerRuntime", null, ["number", "number"]);
        this.QTS_FreeVoidPointer = this.module.cwrap("QTS_FreeVoidPointer", null, ["number", "number"]);
        this.QTS_FreeCString = this.module.cwrap("QTS_FreeCString", null, ["number", "number"]);
        this.QTS_DupValuePointer = this.module.cwrap("QTS_DupValuePointer", "number", ["number", "number"]);
        this.QTS_NewObject = this.module.cwrap("QTS_NewObject", "number", ["number"]);
        this.QTS_NewObjectProto = this.module.cwrap("QTS_NewObjectProto", "number", ["number", "number"]);
        this.QTS_NewArray = this.module.cwrap("QTS_NewArray", "number", ["number"]);
        this.QTS_NewArrayBuffer = this.module.cwrap("QTS_NewArrayBuffer", "number", ["number", "number", "number"]);
        this.QTS_NewFloat64 = this.module.cwrap("QTS_NewFloat64", "number", ["number", "number"]);
        this.QTS_GetFloat64 = this.module.cwrap("QTS_GetFloat64", "number", ["number", "number"]);
        this.QTS_NewString = this.module.cwrap("QTS_NewString", "number", ["number", "number"]);
        this.QTS_GetString = this.module.cwrap("QTS_GetString", "number", ["number", "number"]);
        this.QTS_GetArrayBuffer = this.module.cwrap("QTS_GetArrayBuffer", "number", ["number", "number"]);
        this.QTS_GetArrayBufferLength = this.module.cwrap("QTS_GetArrayBufferLength", "number", ["number", "number"]);
        this.QTS_NewSymbol = this.module.cwrap("QTS_NewSymbol", "number", ["number", "number", "number"]);
        this.QTS_GetSymbolDescriptionOrKey = this.module.cwrap("QTS_GetSymbolDescriptionOrKey", "number", ["number", "number"]);
        this.QTS_IsGlobalSymbol = this.module.cwrap("QTS_IsGlobalSymbol", "number", ["number", "number"]);
        this.QTS_IsJobPending = this.module.cwrap("QTS_IsJobPending", "number", ["number"]);
        this.QTS_ExecutePendingJob = this.module.cwrap("QTS_ExecutePendingJob", "number", ["number", "number", "number"]);
        this.QTS_GetProp = this.module.cwrap("QTS_GetProp", "number", ["number", "number", "number"]);
        this.QTS_GetPropNumber = this.module.cwrap("QTS_GetPropNumber", "number", ["number", "number", "number"]);
        this.QTS_SetProp = this.module.cwrap("QTS_SetProp", null, ["number", "number", "number", "number"]);
        this.QTS_DefineProp = this.module.cwrap("QTS_DefineProp", null, ["number", "number", "number", "number", "number", "number", "boolean", "boolean", "boolean"]);
        this.QTS_GetOwnPropertyNames = this.module.cwrap("QTS_GetOwnPropertyNames", "number", ["number", "number", "number", "number", "number"]);
        this.QTS_Call = this.module.cwrap("QTS_Call", "number", ["number", "number", "number", "number", "number"]);
        this.QTS_ResolveException = this.module.cwrap("QTS_ResolveException", "number", ["number", "number"]);
        this.QTS_Dump = this.module.cwrap("QTS_Dump", "number", ["number", "number"]);
        this.QTS_Eval = this.module.cwrap("QTS_Eval", "number", ["number", "number", "number", "string", "number", "number"]);
        this.QTS_GetModuleNamespace = this.module.cwrap("QTS_GetModuleNamespace", "number", ["number", "number"]);
        this.QTS_Typeof = this.module.cwrap("QTS_Typeof", "number", ["number", "number"]);
        this.QTS_GetLength = this.module.cwrap("QTS_GetLength", "number", ["number", "number", "number"]);
        this.QTS_IsEqual = this.module.cwrap("QTS_IsEqual", "number", ["number", "number", "number", "number"]);
        this.QTS_GetGlobalObject = this.module.cwrap("QTS_GetGlobalObject", "number", ["number"]);
        this.QTS_NewPromiseCapability = this.module.cwrap("QTS_NewPromiseCapability", "number", ["number", "number"]);
        this.QTS_PromiseState = this.module.cwrap("QTS_PromiseState", "number", ["number", "number"]);
        this.QTS_PromiseResult = this.module.cwrap("QTS_PromiseResult", "number", ["number", "number"]);
        this.QTS_TestStringArg = this.module.cwrap("QTS_TestStringArg", null, ["string"]);
        this.QTS_GetDebugLogEnabled = this.module.cwrap("QTS_GetDebugLogEnabled", "number", ["number"]);
        this.QTS_SetDebugLogEnabled = this.module.cwrap("QTS_SetDebugLogEnabled", null, ["number", "number"]);
        this.QTS_BuildIsDebug = this.module.cwrap("QTS_BuildIsDebug", "number", []);
        this.QTS_BuildIsAsyncify = this.module.cwrap("QTS_BuildIsAsyncify", "number", []);
        this.QTS_NewFunction = this.module.cwrap("QTS_NewFunction", "number", ["number", "number", "string"]);
        this.QTS_ArgvGetJSValueConstPointer = this.module.cwrap("QTS_ArgvGetJSValueConstPointer", "number", ["number", "number"]);
        this.QTS_RuntimeEnableInterruptHandler = this.module.cwrap("QTS_RuntimeEnableInterruptHandler", null, ["number"]);
        this.QTS_RuntimeDisableInterruptHandler = this.module.cwrap("QTS_RuntimeDisableInterruptHandler", null, ["number"]);
        this.QTS_RuntimeEnableModuleLoader = this.module.cwrap("QTS_RuntimeEnableModuleLoader", null, ["number", "number"]);
        this.QTS_RuntimeDisableModuleLoader = this.module.cwrap("QTS_RuntimeDisableModuleLoader", null, ["number"]);
        this.QTS_bjson_encode = this.module.cwrap("QTS_bjson_encode", "number", ["number", "number"]);
        this.QTS_bjson_decode = this.module.cwrap("QTS_bjson_decode", "number", ["number", "number"]);
      }
    };
  }
});

// ../v8bench/node_modules/@jitl/quickjs-wasmfile-release-sync/dist/emscripten-module.cjs
var require_emscripten_module = __commonJS({
  "../v8bench/node_modules/@jitl/quickjs-wasmfile-release-sync/dist/emscripten-module.cjs"(exports2, module2) {
    var QuickJSRaw = (() => {
      var _scriptName = typeof document != "undefined" ? document.currentScript?.src : void 0;
      if (typeof __filename != "undefined") _scriptName ||= __filename;
      return (function(moduleArg = {}) {
        var moduleRtn;
        var c = moduleArg, f, n, aa = new Promise((a, b) => {
          f = a;
          n = b;
        });
        function p(a) {
          a = { log: a || function() {
          } };
          for (const b of p.Ia) b(a);
          return c.quickJSEmscriptenExtensions = a;
        }
        p.Ia = [];
        c.quickjsEmscriptenInit = p;
        p.Ia.push((a) => {
          a.getWasmMemory = function() {
            return r;
          };
        });
        var t = Object.assign({}, c), v = "./this.program", w = (a, b) => {
          throw b;
        }, x = "", y, z, fs = require("fs"), A = require("path");
        x = __dirname + "/";
        z = (a) => {
          a = ba(a) ? new URL(a) : A.normalize(a);
          return fs.readFileSync(a);
        };
        y = (a) => {
          a = ba(a) ? new URL(a) : A.normalize(a);
          return new Promise((b, d) => {
            fs.readFile(a, void 0, (e, g) => {
              e ? d(e) : b(g.buffer);
            });
          });
        };
        !c.thisProgram && 1 < process.argv.length && (v = process.argv[1].replace(/\\/g, "/"));
        process.argv.slice(2);
        w = (a, b) => {
          process.exitCode = a;
          throw b;
        };
        var ca = c.print || console.log.bind(console), B = c.printErr || console.error.bind(console);
        Object.assign(c, t);
        t = null;
        c.thisProgram && (v = c.thisProgram);
        var C = c.wasmBinary, r, D = false, E, F, G, H, I;
        function da() {
          var a = r.buffer;
          c.HEAP8 = F = new Int8Array(a);
          c.HEAP16 = new Int16Array(a);
          c.HEAPU8 = G = new Uint8Array(a);
          c.HEAPU16 = new Uint16Array(a);
          c.HEAP32 = H = new Int32Array(a);
          c.HEAPU32 = I = new Uint32Array(a);
          c.HEAPF32 = new Float32Array(a);
          c.HEAPF64 = new Float64Array(a);
        }
        c.wasmMemory ? r = c.wasmMemory : r = new WebAssembly.Memory({ initial: (c.INITIAL_MEMORY || 16777216) / 65536, maximum: 32768 });
        da();
        var ea = [], fa = [], ha = [];
        function ia() {
          var a = c.preRun.shift();
          ea.unshift(a);
        }
        var J = 0, K = null, L = null;
        function M(a) {
          c.onAbort?.(a);
          a = "Aborted(" + a + ")";
          B(a);
          D = true;
          E = 1;
          a = new WebAssembly.RuntimeError(a + ". Build with -sASSERTIONS for more info.");
          n(a);
          throw a;
        }
        var ja = (a) => a.startsWith("data:application/octet-stream;base64,"), ba = (a) => a.startsWith("file://"), N;
        function ka(a) {
          if (a == N && C) return new Uint8Array(C);
          if (z) return z(a);
          throw "both async and sync fetching of the wasm failed";
        }
        function la() {
          var a = N;
          return C ? Promise.resolve().then(() => ka(a)) : y(a).then((b) => new Uint8Array(b), () => ka(a));
        }
        function na(a, b) {
          return la().then((d) => WebAssembly.instantiate(d, a)).then(b, (d) => {
            B(`failed to asynchronously prepare wasm: ${d}`);
            M(d);
          });
        }
        function oa(a, b) {
          return na(a, b);
        }
        function O(a) {
          this.name = "ExitStatus";
          this.message = `Program terminated with exit(${a})`;
          this.status = a;
        }
        var P = (a) => {
          for (; 0 < a.length; ) a.shift()(c);
        }, Q = c.noExitRuntime || true, pa = "undefined" != typeof TextDecoder ? new TextDecoder() : void 0, R = (a, b, d) => {
          var e = b + d;
          for (d = b; a[d] && !(d >= e); ) ++d;
          if (16 < d - b && a.buffer && pa) return pa.decode(a.subarray(b, d));
          for (e = ""; b < d; ) {
            var g = a[b++];
            if (g & 128) {
              var h = a[b++] & 63;
              if (192 == (g & 224)) e += String.fromCharCode((g & 31) << 6 | h);
              else {
                var k = a[b++] & 63;
                g = 224 == (g & 240) ? (g & 15) << 12 | h << 6 | k : (g & 7) << 18 | h << 12 | k << 6 | a[b++] & 63;
                65536 > g ? e += String.fromCharCode(g) : (g -= 65536, e += String.fromCharCode(55296 | g >> 10, 56320 | g & 1023));
              }
            } else e += String.fromCharCode(g);
          }
          return e;
        }, qa = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335], ra = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334], S = {}, T = 0, sa = (a) => {
          E = a;
          Q || 0 < T || (c.onExit?.(a), D = true);
          w(a, new O(a));
        }, ta = (a) => {
          if (!D) try {
            if (a(), !(Q || 0 < T)) try {
              E = a = E, sa(a);
            } catch (b) {
              b instanceof O || "unwind" == b || w(1, b);
            }
          } catch (b) {
            b instanceof O || "unwind" == b || w(1, b);
          }
        }, ua;
        ua = () => performance.now();
        var U = (a, b, d) => {
          var e = G;
          if (!(0 < d)) return 0;
          var g = b;
          d = b + d - 1;
          for (var h = 0; h < a.length; ++h) {
            var k = a.charCodeAt(h);
            if (55296 <= k && 57343 >= k) {
              var l = a.charCodeAt(++h);
              k = 65536 + ((k & 1023) << 10) | l & 1023;
            }
            if (127 >= k) {
              if (b >= d) break;
              e[b++] = k;
            } else {
              if (2047 >= k) {
                if (b + 1 >= d) break;
                e[b++] = 192 | k >> 6;
              } else {
                if (65535 >= k) {
                  if (b + 2 >= d) break;
                  e[b++] = 224 | k >> 12;
                } else {
                  if (b + 3 >= d) break;
                  e[b++] = 240 | k >> 18;
                  e[b++] = 128 | k >> 12 & 63;
                }
                e[b++] = 128 | k >> 6 & 63;
              }
              e[b++] = 128 | k & 63;
            }
          }
          e[b] = 0;
          return b - g;
        }, V = {}, va = () => {
          if (!W) {
            var a = {
              USER: "web_user",
              LOGNAME: "web_user",
              PATH: "/",
              PWD: "/",
              HOME: "/home/web_user",
              LANG: ("object" == typeof navigator && navigator.languages && navigator.languages[0] || "C").replace("-", "_") + ".UTF-8",
              _: v || "./this.program"
            }, b;
            for (b in V) void 0 === V[b] ? delete a[b] : a[b] = V[b];
            var d = [];
            for (b in a) d.push(`${b}=${a[b]}`);
            W = d;
          }
          return W;
        }, W, wa = [null, [], []], xa = (a) => {
          for (var b = 0, d = 0; d < a.length; ++d) {
            var e = a.charCodeAt(d);
            127 >= e ? b++ : 2047 >= e ? b += 2 : 55296 <= e && 57343 >= e ? (b += 4, ++d) : b += 3;
          }
          return b;
        }, Aa = (a, b, d, e) => {
          var g = { string: (m) => {
            var q = 0;
            if (null !== m && void 0 !== m && 0 !== m) {
              q = xa(m) + 1;
              var ma = X(q);
              U(m, ma, q);
              q = ma;
            }
            return q;
          }, array: (m) => {
            var q = X(m.length);
            F.set(m, q);
            return q;
          } };
          a = c["_" + a];
          var h = [], k = 0;
          if (e) for (var l = 0; l < e.length; l++) {
            var u = g[d[l]];
            u ? (0 === k && (k = ya()), h[l] = u(e[l])) : h[l] = e[l];
          }
          d = a(...h);
          return d = (function(m) {
            0 !== k && za(k);
            return "string" === b ? m ? R(G, m) : "" : "boolean" === b ? !!m : m;
          })(d);
        }, Ca = { b: (a, b, d, e) => {
          M(`Assertion failed: ${a ? R(G, a) : ""}, at: ` + [b ? b ? R(G, b) : "" : "unknown filename", d, e ? e ? R(G, e) : "" : "unknown function"]);
        }, q: () => {
          M("");
        }, n: () => {
          Q = false;
          T = 0;
        }, j: function(a, b, d) {
          a = new Date(1e3 * (b + 2097152 >>> 0 < 4194305 - !!a ? (a >>> 0) + 4294967296 * b : NaN));
          H[d >> 2] = a.getSeconds();
          H[d + 4 >> 2] = a.getMinutes();
          H[d + 8 >> 2] = a.getHours();
          H[d + 12 >> 2] = a.getDate();
          H[d + 16 >> 2] = a.getMonth();
          H[d + 20 >> 2] = a.getFullYear() - 1900;
          H[d + 24 >> 2] = a.getDay();
          b = a.getFullYear();
          H[d + 28 >> 2] = (0 !== b % 4 || 0 === b % 100 && 0 !== b % 400 ? ra : qa)[a.getMonth()] + a.getDate() - 1 | 0;
          H[d + 36 >> 2] = -(60 * a.getTimezoneOffset());
          b = new Date(a.getFullYear(), 6, 1).getTimezoneOffset();
          var e = new Date(a.getFullYear(), 0, 1).getTimezoneOffset();
          H[d + 32 >> 2] = (b != e && a.getTimezoneOffset() == Math.min(e, b)) | 0;
        }, l: (a, b) => {
          S[a] && (clearTimeout(S[a].id), delete S[a]);
          if (!b) return 0;
          var d = setTimeout(() => {
            delete S[a];
            ta(() => Ba(a, ua()));
          }, b);
          S[a] = { id: d, Na: b };
          return 0;
        }, o: (a, b, d, e) => {
          var g = (/* @__PURE__ */ new Date()).getFullYear(), h = new Date(g, 0, 1).getTimezoneOffset();
          g = new Date(g, 6, 1).getTimezoneOffset();
          I[a >> 2] = 60 * Math.max(h, g);
          H[b >> 2] = Number(h != g);
          b = (k) => {
            var l = Math.abs(k);
            return `UTC${0 <= k ? "-" : "+"}${String(Math.floor(l / 60)).padStart(2, "0")}${String(l % 60).padStart(2, "0")}`;
          };
          a = b(h);
          b = b(g);
          g < h ? (U(a, d, 17), U(
            b,
            e,
            17
          )) : (U(a, e, 17), U(b, d, 17));
        }, p: () => Date.now(), m: (a) => {
          var b = G.length;
          a >>>= 0;
          if (2147483648 < a) return false;
          for (var d = 1; 4 >= d; d *= 2) {
            var e = b * (1 + 0.2 / d);
            e = Math.min(e, a + 100663296);
            a: {
              e = (Math.min(2147483648, 65536 * Math.ceil(Math.max(a, e) / 65536)) - r.buffer.byteLength + 65535) / 65536;
              try {
                r.grow(e);
                da();
                var g = 1;
                break a;
              } catch (h) {
              }
              g = void 0;
            }
            if (g) return true;
          }
          return false;
        }, f: (a, b) => {
          var d = 0;
          va().forEach((e, g) => {
            var h = b + d;
            g = I[a + 4 * g >> 2] = h;
            for (h = 0; h < e.length; ++h) F[g++] = e.charCodeAt(h);
            F[g] = 0;
            d += e.length + 1;
          });
          return 0;
        }, g: (a, b) => {
          var d = va();
          I[a >> 2] = d.length;
          var e = 0;
          d.forEach((g) => e += g.length + 1);
          I[b >> 2] = e;
          return 0;
        }, e: () => 52, k: function() {
          return 70;
        }, d: (a, b, d, e) => {
          for (var g = 0, h = 0; h < d; h++) {
            var k = I[b >> 2], l = I[b + 4 >> 2];
            b += 8;
            for (var u = 0; u < l; u++) {
              var m = G[k + u], q = wa[a];
              0 === m || 10 === m ? ((1 === a ? ca : B)(R(q, 0)), q.length = 0) : q.push(m);
            }
            g += l;
          }
          I[e >> 2] = g;
          return 0;
        }, a: r, c: sa, s: function(a, b, d, e, g) {
          return c.callbacks.callFunction(void 0, a, b, d, e, g);
        }, r: function(a) {
          return c.callbacks.shouldInterrupt(void 0, a);
        }, i: function(a, b, d) {
          d = d ? R(G, d) : "";
          return c.callbacks.loadModuleSource(
            void 0,
            a,
            b,
            d
          );
        }, h: function(a, b, d, e) {
          d = d ? R(G, d) : "";
          e = e ? R(G, e) : "";
          return c.callbacks.normalizeModule(void 0, a, b, d, e);
        } }, Y = (function() {
          function a(d) {
            Y = d.exports;
            fa.unshift(Y.t);
            J--;
            c.monitorRunDependencies?.(J);
            0 == J && (null !== K && (clearInterval(K), K = null), L && (d = L, L = null, d()));
            return Y;
          }
          var b = { a: Ca };
          J++;
          c.monitorRunDependencies?.(J);
          if (c.instantiateWasm) try {
            return c.instantiateWasm(b, a);
          } catch (d) {
            B(`Module.instantiateWasm callback failed with error: ${d}`), n(d);
          }
          N ||= ja("emscripten-module.wasm") ? "emscripten-module.wasm" : c.locateFile ? c.locateFile("emscripten-module.wasm", x) : x + "emscripten-module.wasm";
          oa(b, function(d) {
            a(d.instance);
          }).catch(n);
          return {};
        })();
        c._malloc = (a) => (c._malloc = Y.u)(a);
        c._QTS_Throw = (a, b) => (c._QTS_Throw = Y.v)(a, b);
        c._QTS_NewError = (a) => (c._QTS_NewError = Y.w)(a);
        c._QTS_RuntimeSetMemoryLimit = (a, b) => (c._QTS_RuntimeSetMemoryLimit = Y.x)(a, b);
        c._QTS_RuntimeComputeMemoryUsage = (a, b) => (c._QTS_RuntimeComputeMemoryUsage = Y.y)(a, b);
        c._QTS_RuntimeDumpMemoryUsage = (a) => (c._QTS_RuntimeDumpMemoryUsage = Y.z)(a);
        c._QTS_RecoverableLeakCheck = () => (c._QTS_RecoverableLeakCheck = Y.A)();
        c._QTS_BuildIsSanitizeLeak = () => (c._QTS_BuildIsSanitizeLeak = Y.B)();
        c._QTS_RuntimeSetMaxStackSize = (a, b) => (c._QTS_RuntimeSetMaxStackSize = Y.C)(a, b);
        c._QTS_GetUndefined = () => (c._QTS_GetUndefined = Y.D)();
        c._QTS_GetNull = () => (c._QTS_GetNull = Y.E)();
        c._QTS_GetFalse = () => (c._QTS_GetFalse = Y.F)();
        c._QTS_GetTrue = () => (c._QTS_GetTrue = Y.G)();
        c._QTS_NewRuntime = () => (c._QTS_NewRuntime = Y.H)();
        c._QTS_FreeRuntime = (a) => (c._QTS_FreeRuntime = Y.I)(a);
        c._free = (a) => (c._free = Y.J)(a);
        c._QTS_NewContext = (a, b) => (c._QTS_NewContext = Y.K)(a, b);
        c._QTS_FreeContext = (a) => (c._QTS_FreeContext = Y.L)(a);
        c._QTS_FreeValuePointer = (a, b) => (c._QTS_FreeValuePointer = Y.M)(a, b);
        c._QTS_FreeValuePointerRuntime = (a, b) => (c._QTS_FreeValuePointerRuntime = Y.N)(a, b);
        c._QTS_FreeVoidPointer = (a, b) => (c._QTS_FreeVoidPointer = Y.O)(a, b);
        c._QTS_FreeCString = (a, b) => (c._QTS_FreeCString = Y.P)(a, b);
        c._QTS_DupValuePointer = (a, b) => (c._QTS_DupValuePointer = Y.Q)(a, b);
        c._QTS_NewObject = (a) => (c._QTS_NewObject = Y.R)(a);
        c._QTS_NewObjectProto = (a, b) => (c._QTS_NewObjectProto = Y.S)(a, b);
        c._QTS_NewArray = (a) => (c._QTS_NewArray = Y.T)(a);
        c._QTS_NewArrayBuffer = (a, b, d) => (c._QTS_NewArrayBuffer = Y.U)(a, b, d);
        c._QTS_NewFloat64 = (a, b) => (c._QTS_NewFloat64 = Y.V)(a, b);
        c._QTS_GetFloat64 = (a, b) => (c._QTS_GetFloat64 = Y.W)(a, b);
        c._QTS_NewString = (a, b) => (c._QTS_NewString = Y.X)(a, b);
        c._QTS_GetString = (a, b) => (c._QTS_GetString = Y.Y)(a, b);
        c._QTS_GetArrayBuffer = (a, b) => (c._QTS_GetArrayBuffer = Y.Z)(a, b);
        c._QTS_GetArrayBufferLength = (a, b) => (c._QTS_GetArrayBufferLength = Y._)(a, b);
        c._QTS_NewSymbol = (a, b, d) => (c._QTS_NewSymbol = Y.$)(a, b, d);
        c._QTS_GetSymbolDescriptionOrKey = (a, b) => (c._QTS_GetSymbolDescriptionOrKey = Y.aa)(a, b);
        c._QTS_IsGlobalSymbol = (a, b) => (c._QTS_IsGlobalSymbol = Y.ba)(a, b);
        c._QTS_IsJobPending = (a) => (c._QTS_IsJobPending = Y.ca)(a);
        c._QTS_ExecutePendingJob = (a, b, d) => (c._QTS_ExecutePendingJob = Y.da)(a, b, d);
        c._QTS_GetProp = (a, b, d) => (c._QTS_GetProp = Y.ea)(a, b, d);
        c._QTS_GetPropNumber = (a, b, d) => (c._QTS_GetPropNumber = Y.fa)(a, b, d);
        c._QTS_SetProp = (a, b, d, e) => (c._QTS_SetProp = Y.ga)(a, b, d, e);
        c._QTS_DefineProp = (a, b, d, e, g, h, k, l, u) => (c._QTS_DefineProp = Y.ha)(a, b, d, e, g, h, k, l, u);
        c._QTS_GetOwnPropertyNames = (a, b, d, e, g) => (c._QTS_GetOwnPropertyNames = Y.ia)(a, b, d, e, g);
        c._QTS_Call = (a, b, d, e, g) => (c._QTS_Call = Y.ja)(a, b, d, e, g);
        c._QTS_ResolveException = (a, b) => (c._QTS_ResolveException = Y.ka)(a, b);
        c._QTS_Dump = (a, b) => (c._QTS_Dump = Y.la)(a, b);
        c._QTS_Eval = (a, b, d, e, g, h) => (c._QTS_Eval = Y.ma)(a, b, d, e, g, h);
        c._QTS_GetModuleNamespace = (a, b) => (c._QTS_GetModuleNamespace = Y.na)(a, b);
        c._QTS_Typeof = (a, b) => (c._QTS_Typeof = Y.oa)(a, b);
        c._QTS_GetLength = (a, b, d) => (c._QTS_GetLength = Y.pa)(a, b, d);
        c._QTS_IsEqual = (a, b, d, e) => (c._QTS_IsEqual = Y.qa)(a, b, d, e);
        c._QTS_GetGlobalObject = (a) => (c._QTS_GetGlobalObject = Y.ra)(a);
        c._QTS_NewPromiseCapability = (a, b) => (c._QTS_NewPromiseCapability = Y.sa)(a, b);
        c._QTS_PromiseState = (a, b) => (c._QTS_PromiseState = Y.ta)(a, b);
        c._QTS_PromiseResult = (a, b) => (c._QTS_PromiseResult = Y.ua)(a, b);
        c._QTS_TestStringArg = (a) => (c._QTS_TestStringArg = Y.va)(a);
        c._QTS_GetDebugLogEnabled = (a) => (c._QTS_GetDebugLogEnabled = Y.wa)(a);
        c._QTS_SetDebugLogEnabled = (a, b) => (c._QTS_SetDebugLogEnabled = Y.xa)(a, b);
        c._QTS_BuildIsDebug = () => (c._QTS_BuildIsDebug = Y.ya)();
        c._QTS_BuildIsAsyncify = () => (c._QTS_BuildIsAsyncify = Y.za)();
        c._QTS_NewFunction = (a, b, d) => (c._QTS_NewFunction = Y.Aa)(a, b, d);
        c._QTS_ArgvGetJSValueConstPointer = (a, b) => (c._QTS_ArgvGetJSValueConstPointer = Y.Ba)(a, b);
        c._QTS_RuntimeEnableInterruptHandler = (a) => (c._QTS_RuntimeEnableInterruptHandler = Y.Ca)(a);
        c._QTS_RuntimeDisableInterruptHandler = (a) => (c._QTS_RuntimeDisableInterruptHandler = Y.Da)(a);
        c._QTS_RuntimeEnableModuleLoader = (a, b) => (c._QTS_RuntimeEnableModuleLoader = Y.Ea)(a, b);
        c._QTS_RuntimeDisableModuleLoader = (a) => (c._QTS_RuntimeDisableModuleLoader = Y.Fa)(a);
        c._QTS_bjson_encode = (a, b) => (c._QTS_bjson_encode = Y.Ga)(a, b);
        c._QTS_bjson_decode = (a, b) => (c._QTS_bjson_decode = Y.Ha)(a, b);
        var Ba = (a, b) => (Ba = Y.Ja)(a, b), za = (a) => (za = Y.Ka)(a), X = (a) => (X = Y.La)(a), ya = () => (ya = Y.Ma)();
        c.cwrap = (a, b, d, e) => {
          var g = !d || d.every((h) => "number" === h || "boolean" === h);
          return "string" !== b && g && !e ? c["_" + a] : (...h) => Aa(a, b, d, h);
        };
        c.UTF8ToString = (a, b) => a ? R(G, a, b) : "";
        c.stringToUTF8 = (a, b, d) => U(a, b, d);
        c.lengthBytesUTF8 = xa;
        var Z;
        L = function Da() {
          Z || Ea();
          Z || (L = Da);
        };
        function Ea() {
          function a() {
            if (!Z && (Z = true, c.calledRun = true, !D)) {
              P(fa);
              f(c);
              c.onRuntimeInitialized?.();
              if (c.postRun) for ("function" == typeof c.postRun && (c.postRun = [c.postRun]); c.postRun.length; ) {
                var b = c.postRun.shift();
                ha.unshift(b);
              }
              P(ha);
            }
          }
          if (!(0 < J)) {
            if (c.preRun) for ("function" == typeof c.preRun && (c.preRun = [c.preRun]); c.preRun.length; ) ia();
            P(ea);
            0 < J || (c.setStatus ? (c.setStatus("Running..."), setTimeout(function() {
              setTimeout(function() {
                c.setStatus("");
              }, 1);
              a();
            }, 1)) : a());
          }
        }
        if (c.preInit) for ("function" == typeof c.preInit && (c.preInit = [c.preInit]); 0 < c.preInit.length; ) c.preInit.pop()();
        Ea();
        moduleRtn = aa;
        return moduleRtn;
      });
    })();
    if (typeof exports2 === "object" && typeof module2 === "object")
      module2.exports = QuickJSRaw;
    else if (typeof define === "function" && define["amd"])
      define([], () => QuickJSRaw);
  }
});

// bundle.cjs
var { newQuickJSWASMModuleFromVariant } = require_dist2();
var { QuickJSFFI } = require_ffi();
var load = require_emscripten_module();
module.exports = () => newQuickJSWASMModuleFromVariant({ type: "sync", importFFI: async () => QuickJSFFI, importModuleLoader: async () => (opts) => load({ ...opts, wasmBinary: require("node:fs").readFileSync(require("node:path").join(__dirname, "emscripten-module.wasm")) }) });
