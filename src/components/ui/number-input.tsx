import { NumberInput as ChakraNumberInput } from '@chakra-ui/react';
import * as React from 'react';

export interface NumberInputRootProps extends ChakraNumberInput.RootProps {}

export const NumberInputRoot = React.forwardRef<
  HTMLDivElement,
  NumberInputRootProps
>(function NumberInputRoot(props, ref) {
  return <ChakraNumberInput.Root ref={ref} {...props} />;
});

export interface NumberInputFieldProps extends ChakraNumberInput.InputProps {}

export const NumberInputField = React.forwardRef<
  HTMLInputElement,
  NumberInputFieldProps
>(function NumberInputField(props, ref) {
  return <ChakraNumberInput.Input ref={ref} {...props} />;
});

export const NumberInputIncrementTrigger = ChakraNumberInput.IncrementTrigger;
export const NumberInputDecrementTrigger = ChakraNumberInput.DecrementTrigger;
export const NumberInputScrubber = ChakraNumberInput.Scrubber;
export const NumberInputLabel = ChakraNumberInput.Label;
export const NumberInputControl = ChakraNumberInput.Control;
