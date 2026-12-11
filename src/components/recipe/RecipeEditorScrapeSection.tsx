'use client';

import {
  Badge,
  Button,
  Card,
  HStack,
  Input,
  Text,
  VStack,
} from '@chakra-ui/react';
import { Download, Link } from 'lucide-react';
import { Field } from '@/components/ui/field';
import type { Recipe } from '@/types';

type RecipeEditorScrapeSectionProps = {
  recipe?: Recipe | null;
  scrapingUrl: string;
  scrapingLoading: boolean;
  showManualImport: boolean;
  onScrapingUrlChange: (url: string) => void;
  onScrape: () => void;
  onDismissManualImport: () => void;
};

export function RecipeEditorScrapeSection({
  recipe,
  scrapingUrl,
  scrapingLoading,
  showManualImport,
  onScrapingUrlChange,
  onScrape,
  onDismissManualImport,
}: RecipeEditorScrapeSectionProps) {
  if (recipe) {
    return null;
  }

  return (
    <>
      <Card.Root
        boxShadow="md"
        borderWidth={1}
        borderColor="blue.200"
        bg="gradient-to-r"
        gradientFrom="blue.50"
        gradientTo="cyan.50"
        _dark={{
          bgGradient: 'none',
          bg: 'bg.panel',
          borderColor: 'blue.800',
        }}
      >
        <Card.Header pb={4}>
          <HStack gap={2} align="center">
            <Badge colorPalette="blue" variant="subtle" px={3} py={1}>
              <Link size={14} />
              Tuo resepti verkkosivulta
            </Badge>
          </HStack>
        </Card.Header>
        <Card.Body pt={0}>
          <VStack gap={4} align="stretch">
            <Text fontSize="sm" color="fg.muted" fontStyle="italic">
              Liitä reseptin URL-osoite. Käytämme AI:ta älykkääseen reseptin
              hakemiseen.
            </Text>
            <VStack
              gap={3}
              align="stretch"
              display={{ base: 'flex', md: 'none' }}
            >
              <Field label="Reseptin URL">
                <Input
                  value={scrapingUrl}
                  onChange={e => onScrapingUrlChange(e.target.value)}
                  placeholder="https://www.kinuskikissa.fi/reseptin-nimi"
                  size="lg"
                  borderColor="blue.300"
                  _focus={{
                    borderColor: 'blue.400',
                    boxShadow: '0 0 0 1px blue.400',
                  }}
                />
              </Field>
              <Button
                onClick={onScrape}
                loading={scrapingLoading}
                loadingText="Haetaan..."
                colorPalette="blue"
                size="lg"
                px={6}
                boxShadow="md"
                w="full"
              >
                <Download size={18} />
                Hae resepti
              </Button>
            </VStack>
            <HStack gap={3} align="end" display={{ base: 'none', md: 'flex' }}>
              <Field label="Reseptin URL" flex={1}>
                <Input
                  value={scrapingUrl}
                  onChange={e => onScrapingUrlChange(e.target.value)}
                  placeholder="https://www.kinuskikissa.fi/reseptin-nimi"
                  size="lg"
                  borderColor="blue.300"
                  _focus={{
                    borderColor: 'blue.400',
                    boxShadow: '0 0 0 1px blue.400',
                  }}
                />
              </Field>
              <Button
                onClick={onScrape}
                loading={scrapingLoading}
                loadingText="Haetaan..."
                colorPalette="blue"
                size="lg"
                px={6}
                boxShadow="md"
                flexShrink={0}
              >
                <Download size={18} />
                Hae resepti
              </Button>
            </HStack>
          </VStack>
        </Card.Body>
      </Card.Root>

      {showManualImport && (
        <Card.Root
          boxShadow="md"
          borderWidth={1}
          borderColor="yellow.200"
          bg="gradient-to-r"
          gradientFrom="yellow.50"
          gradientTo="orange.50"
          _dark={{
            bgGradient: 'none',
            bg: 'bg.panel',
            borderColor: 'yellow.800',
          }}
        >
          <Card.Header pb={4}>
            <HStack gap={2} align="center">
              <Badge colorPalette="yellow" variant="subtle" px={3} py={1}>
                Manuaalinen tuonti
              </Badge>
            </HStack>
          </Card.Header>
          <Card.Body pt={0}>
            <VStack gap={4} align="stretch">
              <Text fontSize="sm" color="fg.muted" fontWeight="medium">
                AI-haku ei onnistunut. Voit kopioida reseptin tiedot
                manuaalisesti:
              </Text>
              <VStack gap={3} align="stretch" fontSize="sm" color="fg.muted">
                <Text>
                  <strong>1.</strong> Avaa reseptisivu toisessa välilehdessä
                </Text>
                <Text>
                  <strong>2.</strong> Kopioi reseptin nimi ja liitä se
                  &quot;Reseptin nimi&quot; -kenttään alapuolella
                </Text>
                <Text>
                  <strong>3.</strong> Kopioi ainesosat yksi kerrallaan
                  &quot;Ainesosat&quot; -osioon
                </Text>
                <Text>
                  <strong>4.</strong> Kopioi valmistusohjeet vaihe kerrallaan
                  &quot;Valmistusohjeet&quot; -osioon
                </Text>
              </VStack>
              <HStack gap={3} justify="end">
                <Button
                  onClick={onDismissManualImport}
                  variant="ghost"
                  colorPalette="gray"
                  size="sm"
                >
                  Sulje ohje
                </Button>
              </HStack>
            </VStack>
          </Card.Body>
        </Card.Root>
      )}
    </>
  );
}
