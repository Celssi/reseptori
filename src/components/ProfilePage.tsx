'use client';

import { Box, Button, Container, Heading, HStack, Text, VStack } from '@chakra-ui/react';
import { FileDown, FileUp } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Avatar } from '@/components/ui/avatar';
import { RecipePanel } from '@/components/recipe/RecipePanel';
import { toaster } from '@/components/ui/toaster-instance';
import { getAllRecipes, createRecipe } from '@/lib/firestore';
import { parseRecipesFromMarkdown, recipesToMarkdown } from '@/lib/recipeMarkdown';

async function exportRecipesToMarkdown() {
  const recipes = await getAllRecipes();
  const markdown = recipesToMarkdown(recipes);

  const blob = new Blob([markdown], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `reseptori-${new Date().toISOString().split('T')[0]}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

async function importRecipesFromMarkdown(file: File, createdBy: string) {
  const text = await file.text();
  const parsed = parseRecipesFromMarkdown(text);
  if (parsed.length === 0) {
    throw new Error('NO_RECIPES');
  }

  await Promise.all(
    parsed.map((recipe) =>
      createRecipe({
        name: recipe.name,
        category: recipe.category,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
        components: recipe.components,
        createdBy,
        notes: recipe.notes ?? '',
        servings: recipe.servings,
        prepMinutes: recipe.prepMinutes,
        cookMinutes: recipe.cookMinutes,
      }),
    ),
  );

  return parsed.length;
}

interface ProfilePageProps {
  onImported?: () => void;
}

export default function ProfilePage({ onImported }: ProfilePageProps) {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<'export' | 'import' | null>(null);

  const handleExport = async () => {
    setBusy('export');
    try {
      await exportRecipesToMarkdown();
      toaster.success({
        title: 'Vienti onnistui',
        description: 'Reseptit ladattiin tiedostoon.',
      });
    } catch (error) {
      console.error('Error exporting recipes:', error);
      toaster.error({
        title: 'Vienti epäonnistui',
        description: 'Reseptien vienti epäonnistui. Yritä uudelleen.',
      });
    } finally {
      setBusy(null);
    }
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!user?.uid) {
      toaster.error({
        title: 'Tuonti epäonnistui',
        description: 'Kirjautuminen vaaditaan. Kirjaudu sisään uudelleen.',
      });
      return;
    }

    setBusy('import');
    try {
      const count = await importRecipesFromMarkdown(file, user.uid);
      onImported?.();
      toaster.success({
        title: 'Tuonti onnistui',
        description: count === 1 ? '1 resepti tuotiin.' : `${count} reseptiä tuotiin.`,
      });
    } catch (error) {
      console.error('Error importing recipes:', error);
      toaster.error({
        title: 'Tuonti epäonnistui',
        description:
          error instanceof Error && error.message === 'NO_RECIPES'
            ? 'Tiedostosta ei löytynyt reseptejä.'
            : 'Reseptien tuonti epäonnistui. Yritä uudelleen.',
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <Container maxW='3xl' py={{ base: 4, md: 8 }} px={{ base: 3, md: 6 }}>
      <VStack align='stretch' gap={{ base: 4, md: 6 }}>
        <Heading as='h1' size={{ base: 'xl', md: '2xl' }} color='fg'>
          Profiili
        </Heading>

        <RecipePanel p={{ base: 4, md: 5 }}>
          <HStack gap={4} align='center'>
            <Avatar size='lg' name={user?.displayName || user?.email || ''} src={user?.photoURL || ''} />
            <Box minW={0}>
              <Text fontWeight='semibold' fontSize='lg'>
                {user?.displayName || 'Käyttäjä'}
              </Text>
              {user?.email ? (
                <Text fontSize='sm' color='fg.muted'>
                  {user.email}
                </Text>
              ) : null}
            </Box>
          </HStack>
        </RecipePanel>

        <RecipePanel p={{ base: 4, md: 5 }}>
          <Heading as='h2' size='md' mb={2}>
            Vie reseptit
          </Heading>
          <Text color='fg.muted' mb={4}>
            Lataa kaikki reseptit Markdown-tiedostona.
          </Text>
          <Button
            onClick={() => void handleExport()}
            variant='outline'
            colorPalette='gray'
            minH='44px'
            loading={busy === 'export'}
            loadingText='Viedään...'
            disabled={busy !== null}
          >
            <FileDown size={16} aria-hidden />
            Vie reseptit
          </Button>
        </RecipePanel>

        <RecipePanel p={{ base: 4, md: 5 }}>
          <Heading as='h2' size='md' mb={2}>
            Tuo reseptit
          </Heading>
          <Text color='fg.muted' mb={4}>
            Tuo reseptit Reseptorin vientitiedostosta. Tuonti luo uudet reseptit.
          </Text>
          <input
            ref={fileInputRef}
            type='file'
            accept='.md,.markdown,text/markdown,text/plain'
            hidden
            onChange={(event) => {
              void handleImportFile(event);
            }}
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            variant='outline'
            colorPalette='gray'
            minH='44px'
            loading={busy === 'import'}
            loadingText='Tuodaan...'
            disabled={busy !== null}
          >
            <FileUp size={16} aria-hidden />
            Tuo reseptit
          </Button>
        </RecipePanel>
      </VStack>
    </Container>
  );
}
