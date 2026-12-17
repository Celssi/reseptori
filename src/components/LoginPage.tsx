'use client';

import {
  Box,
  Button,
  Container,
  Heading,
  Text,
  VStack,
} from '@chakra-ui/react';
import Image from 'next/image';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { FcGoogle } from 'react-icons/fc';
import { toaster } from '@/components/ui/toaster-instance';
import { Alert } from '@/components/ui/alert';
import { useColorModeValue } from '@/components/ui/color-mode';

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { signInWithGoogle } = useAuth();

  const hoverBg = useColorModeValue('gray.50', 'bg.muted');
  const hoverBorder = useColorModeValue('gray.300', 'gray.600');

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await signInWithGoogle();
      toaster.success({
        title: 'Onnistui',
        description: 'Kirjautuminen onnistui.',
      });
    } catch (error: any) {
      const errorMessage =
        error.message || 'Kirjautuminen epäonnistui. Yritä uudelleen.';
      setError(errorMessage);
      toaster.error({
        title: 'Virhe',
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container
      as="main"
      maxW="md"
      py={{ base: 12, md: 20 }}
      px={{ base: 3, md: 6 }}
    >
      <VStack gap={8} align="center">
        <Box textAlign="center">
          <Box asChild mx="auto" mb={5} borderRadius="22%" boxShadow="sm">
            <Image
              priority
              src="/icons/icon-192x192.png"
              width={96}
              height={96}
              alt="Reseptori-siili"
            />
          </Box>
          <Heading as="h1" size="2xl" mb={4} color="#c2410c">
            Reseptori
          </Heading>
          <Text fontSize="lg" color="fg.muted">
            Yhteinen reseptikirja sinulle ja puolisollesi
          </Text>
        </Box>

        <Box w="full" maxW="sm">
          {error && (
            <Alert status="error" mb={4} title={error} borderRadius="md" />
          )}

          <Button
            w="full"
            size="lg"
            onClick={handleGoogleSignIn}
            loading={isLoading}
            loadingText="Kirjaudutaan sisään..."
            variant="outline"
            borderWidth={2}
            _hover={{
              bg: hoverBg,
              borderColor: hoverBorder,
            }}
          >
            <FcGoogle />
            Kirjaudu Google-tilillä
          </Button>

          <Text fontSize="sm" color="fg.muted" textAlign="center" mt={4}>
            Tämä sovellus on saatavilla vain valtuutetuille käyttäjille.
          </Text>
        </Box>
      </VStack>
    </Container>
  );
}
