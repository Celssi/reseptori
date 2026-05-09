'use client';

import {
  Box,
  Button,
  Container,
  Input,
  Textarea,
  VStack,
  HStack,
  Flex,
  IconButton,
  Text,
  Card,
  Badge,
  Grid,
  GridItem,
} from '@chakra-ui/react';
import { Field } from '@/components/ui/field';
import { useState, useEffect } from 'react';
import { Plus, X, Save, ArrowLeft, Link, Download, Layers } from 'lucide-react';
import { Recipe, RecipeComponent } from '@/types';
import { createRecipe, updateRecipe } from '@/lib/firestore';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { toaster } from '@/components/ui/toaster';
import { getSectionColor } from '@/lib/categoryColors';
import { RECIPE_CATEGORIES } from '@/lib/recipeCategories';
import { useColorModeValue } from '@/components/ui/color-mode';

const sectionCardProps = {
  boxShadow: 'md' as const,
  borderWidth: 1,
  borderColor: 'gray.200',
  borderLeftWidth: '3px',
  borderLeftColor: 'orange.400',
};

interface RecipeEditorProps {
  recipe?: Recipe | null;
  onSave?: (recipe: Recipe) => void;
  onCancel?: () => void;
}

export default function RecipeEditor({
  recipe,
  onSave,
  onCancel,
}: RecipeEditorProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [ingredients, setIngredients] = useState<string[]>(['']);
  const [steps, setSteps] = useState<string[]>(['']);
  const [components, setComponents] = useState<RecipeComponent[]>([]);
  const [isMultiComponent, setIsMultiComponent] = useState(false);
  const [notes, setNotes] = useState('');
  const [servings, setServings] = useState<number | ''>('');
  const [loading, setLoading] = useState(false);
  const [scrapingUrl, setScrapingUrl] = useState('');
  const [scrapingLoading, setScrapingLoading] = useState(false);
  const [showManualImport, setShowManualImport] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    category?: string;
    ingredients?: string;
    steps?: string;
    components?: string;
  }>({});
  const { user } = useAuth();
  const stickyBarBg = useColorModeValue(
    'rgba(255,255,255,0.92)',
    'rgba(26,32,44,0.92)'
  );
  const stickyBarBorder = useColorModeValue('gray.200', 'gray.600');

  useEffect(() => {
    if (recipe) {
      setName(recipe.name);
      setCategory(recipe.category);
      setIngredients(recipe.ingredients.length > 0 ? recipe.ingredients : ['']);
      setSteps(recipe.steps.length > 0 ? recipe.steps : ['']);
      setNotes(recipe.notes || '');
      setServings(recipe.servings ?? '');

      // Check if recipe has components
      if (recipe.components && recipe.components.length > 0) {
        setComponents(recipe.components);
        setIsMultiComponent(true);
      } else {
        setComponents([]);
        setIsMultiComponent(false);
      }
    }
  }, [recipe]);

  const addIngredient = () => {
    setIngredients([...ingredients, '']);
  };

  const removeIngredient = (index: number) => {
    if (ingredients.length > 1) {
      setIngredients(ingredients.filter((_, i) => i !== index));
    }
  };

  const updateIngredient = (index: number, value: string) => {
    const newIngredients = [...ingredients];
    newIngredients[index] = value;
    setIngredients(newIngredients);
  };

  const addStep = () => {
    setSteps([...steps, '']);
  };

  const removeStep = (index: number) => {
    if (steps.length > 1) {
      setSteps(steps.filter((_, i) => i !== index));
    }
  };

  const updateStep = (index: number, value: string) => {
    const newSteps = [...steps];
    newSteps[index] = value;
    setSteps(newSteps);
  };

  // Component management functions
  const addComponent = () => {
    setComponents([
      ...components,
      { name: '', ingredients: [''], steps: [''] },
    ]);
  };

  const removeComponent = (index: number) => {
    if (components.length > 1) {
      setComponents(components.filter((_, i) => i !== index));
    }
  };

  const updateComponentName = (index: number, name: string) => {
    const newComponents = [...components];
    newComponents[index].name = name;
    setComponents(newComponents);
  };

  const addComponentIngredient = (componentIndex: number) => {
    const newComponents = [...components];
    newComponents[componentIndex].ingredients.push('');
    setComponents(newComponents);
  };

  const removeComponentIngredient = (
    componentIndex: number,
    ingredientIndex: number
  ) => {
    const newComponents = [...components];
    if (newComponents[componentIndex].ingredients.length > 1) {
      newComponents[componentIndex].ingredients = newComponents[
        componentIndex
      ].ingredients.filter((_, i) => i !== ingredientIndex);
      setComponents(newComponents);
    }
  };

  const updateComponentIngredient = (
    componentIndex: number,
    ingredientIndex: number,
    value: string
  ) => {
    const newComponents = [...components];
    newComponents[componentIndex].ingredients[ingredientIndex] = value;
    setComponents(newComponents);
  };

  const addComponentStep = (componentIndex: number) => {
    const newComponents = [...components];
    newComponents[componentIndex].steps.push('');
    setComponents(newComponents);
  };

  const removeComponentStep = (componentIndex: number, stepIndex: number) => {
    const newComponents = [...components];
    if (newComponents[componentIndex].steps.length > 1) {
      newComponents[componentIndex].steps = newComponents[
        componentIndex
      ].steps.filter((_, i) => i !== stepIndex);
      setComponents(newComponents);
    }
  };

  const updateComponentStep = (
    componentIndex: number,
    stepIndex: number,
    value: string
  ) => {
    const newComponents = [...components];
    newComponents[componentIndex].steps[stepIndex] = value;
    setComponents(newComponents);
  };

  const toggleMultiComponent = () => {
    if (!isMultiComponent && components.length === 0) {
      // Switch to multi-component mode
      setComponents([
        {
          name: '',
          ingredients: ingredients.filter(i => i.trim()),
          steps: steps.filter(s => s.trim()),
        },
      ]);
      setIngredients(['']);
      setSteps(['']);
    } else if (isMultiComponent && components.length === 1) {
      // Switch back to simple mode if only one component
      const comp = components[0];
      setIngredients(comp.ingredients.length > 0 ? comp.ingredients : ['']);
      setSteps(comp.steps.length > 0 ? comp.steps : ['']);
      setComponents([]);
    }
    setIsMultiComponent(!isMultiComponent);
  };

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!name.trim()) {
      newErrors.name = 'Reseptin nimi on pakollinen';
    }

    if (!category.trim()) {
      newErrors.category = 'Kategoria on pakollinen';
    }

    if (isMultiComponent) {
      // Validate components
      if (components.length === 0) {
        newErrors.components = 'Vähintään yksi komponentti on pakollinen';
      } else {
        let hasValidComponent = false;
        for (const component of components) {
          const filteredIngredients = component.ingredients.filter(ing =>
            ing.trim()
          );
          const filteredSteps = component.steps.filter(step => step.trim());
          if (
            component.name.trim() &&
            filteredIngredients.length > 0 &&
            filteredSteps.length > 0
          ) {
            hasValidComponent = true;
            break;
          }
        }
        if (!hasValidComponent) {
          newErrors.components =
            'Vähintään yksi komponentti tarvitsee nimen, ainesosia ja vaiheita';
        }
      }
    } else {
      // Validate simple recipe
      const filteredIngredients = ingredients.filter(ing => ing.trim());
      if (filteredIngredients.length === 0) {
        newErrors.ingredients = 'Vähintään yksi ainesosa on pakollinen';
      }

      const filteredSteps = steps.filter(step => step.trim());
      if (filteredSteps.length === 0) {
        newErrors.steps = 'Vähintään yksi valmistusohje on pakollinen';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleScrapeRecipe = async () => {
    if (!scrapingUrl.trim()) {
      toaster.error({
        title: 'Virhe',
        description: 'Anna reseptin URL-osoite.',
      });
      return;
    }

    let parsedScrapeUrl: URL;
    try {
      parsedScrapeUrl = new URL(scrapingUrl);
    } catch {
      toaster.error({
        title: 'Virhe',
        description: 'Anna kelvollinen URL-osoite.',
      });
      return;
    }
    if (
      parsedScrapeUrl.protocol !== 'http:' &&
      parsedScrapeUrl.protocol !== 'https:'
    ) {
      toaster.error({
        title: 'Virhe',
        description: 'Käytä http- tai https-osoitetta.',
      });
      return;
    }

    setScrapingLoading(true);

    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        setScrapingLoading(false);
        toaster.error({
          title: 'Virhe',
          description: 'Kirjautuminen vaaditaan. Kirjaudu sisään uudelleen.',
        });
        return;
      }

      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ url: scrapingUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Reseptin lataaminen epäonnistui');
      }

      const scrapedRecipe = data.recipe;
      if (!scrapedRecipe || typeof scrapedRecipe !== 'object') {
        throw new Error('Reseptin lataaminen epäonnistui');
      }
      if (
        typeof scrapedRecipe.name !== 'string' ||
        !scrapedRecipe.name.trim()
      ) {
        throw new Error('Reseptin lataaminen epäonnistui');
      }

      const normalizedServings = ((): number | '' => {
        const v = scrapedRecipe.servings;
        if (v === null || v === undefined || v === '') {
          return '';
        }
        if (typeof v === 'number' && Number.isFinite(v) && v >= 1) {
          return Math.floor(v);
        }
        if (typeof v === 'string') {
          const n = parseInt(v.trim(), 10);
          if (Number.isFinite(n) && n >= 1) {
            return n;
          }
        }
        return '';
      })();

      // Update form with scraped data
      setName(scrapedRecipe.name);
      setCategory(scrapedRecipe.category || 'Leivonnaiset');
      setNotes(scrapedRecipe.notes || '');
      setServings(normalizedServings);

      // Check if scraped recipe has components
      if (scrapedRecipe.components && scrapedRecipe.components.length > 0) {
        setComponents(scrapedRecipe.components);
        setIsMultiComponent(true);
        setIngredients(['']);
        setSteps(['']);
      } else {
        setIngredients(
          (scrapedRecipe.ingredients?.length ?? 0) > 0
            ? scrapedRecipe.ingredients
            : ['']
        );
        setSteps(
          (scrapedRecipe.steps?.length ?? 0) > 0 ? scrapedRecipe.steps : ['']
        );
        setComponents([]);
        setIsMultiComponent(false);
      }

      // Clear the URL input
      setScrapingUrl('');

      toaster.success({
        title: 'Onnistui',
        description: 'Resepti tuotu onnistuneesti AI:n avulla!',
      });
    } catch (error) {
      console.error('Error scraping recipe:', error);
      toaster.error({
        title: 'Haku epäonnistui',
        description: 'AI-haku epäonnistui. Kokeile manuaalista tuontia.',
      });
      setShowManualImport(true);
    } finally {
      setScrapingLoading(false);
    }
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      let recipeData: any = {
        name: name.trim(),
        category: category.trim(),
        notes: notes.trim() || undefined,
        createdBy: user?.uid || '',
        servings: typeof servings === 'number' ? servings : undefined,
      };

      if (isMultiComponent) {
        // Filter and clean components
        const filteredComponents = components
          .filter(comp => comp.name.trim())
          .map(comp => ({
            name: comp.name.trim(),
            ingredients: comp.ingredients.filter(ing => ing.trim()),
            steps: comp.steps.filter(step => step.trim()),
          }))
          .filter(comp => comp.ingredients.length > 0 && comp.steps.length > 0);

        recipeData.components = filteredComponents;
        recipeData.ingredients = [];
        recipeData.steps = [];
      } else {
        // Simple recipe
        const filteredIngredients = ingredients.filter(ing => ing.trim());
        const filteredSteps = steps.filter(step => step.trim());

        recipeData.ingredients = filteredIngredients;
        recipeData.steps = filteredSteps;
        // Don't set components to undefined - just omit it entirely
      }

      // Clean undefined values before saving to Firestore
      Object.keys(recipeData).forEach(key => {
        if (recipeData[key] === undefined) {
          delete recipeData[key];
        }
      });

      let savedRecipe: Recipe;

      if (recipe) {
        await updateRecipe(recipe.id, recipeData);
        savedRecipe = { ...recipe, ...recipeData };
      } else {
        const recipeId = await createRecipe(recipeData);
        savedRecipe = {
          id: recipeId,
          ...recipeData,
          createdAt: new Date() as any,
          updatedAt: new Date() as any,
        } as Recipe;
      }

      toaster.success({
        title: 'Onnistui',
        description: recipe ? 'Resepti päivitetty.' : 'Resepti tallennettu.',
      });

      onSave?.(savedRecipe);
    } catch (error) {
      console.error('Error saving recipe:', error);
      toaster.error({
        title: 'Virhe',
        description: 'Reseptin tallentaminen epäonnistui.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container
      maxW="5xl"
      py={{ base: 4, md: 8 }}
      px={{ base: 4, md: 6 }}
      pb={{ base: 24, md: 8 }}
    >
      <VStack gap={{ base: 4, md: 8 }} align="stretch">
        <Card.Root
          bg="gradient-to-r"
          gradientFrom="orange.50"
          gradientTo="red.50"
          borderWidth={1}
          borderColor="orange.200"
        >
          <Card.Body p={{ base: 4, md: 6 }}>
            <VStack gap={4} align="stretch">
              <HStack
                justify="space-between"
                align="center"
                wrap="wrap"
                gap={2}
              >
                <HStack
                  gap={{ base: 2, md: 4 }}
                  align="center"
                  minW="fit-content"
                >
                  <IconButton
                    onClick={onCancel}
                    variant="ghost"
                    aria-label="Takaisin"
                    size={{ base: 'md', md: 'lg' }}
                    colorPalette="orange"
                  >
                    <ArrowLeft size={20} />
                  </IconButton>
                  <Box>
                    <Text
                      fontSize={{ base: 'xl', md: '3xl' }}
                      fontWeight="bold"
                      color="gray.800"
                      lineHeight="shorter"
                    >
                      {recipe ? 'Muokkaa Reseptiä' : 'Uusi Resepti'}
                    </Text>
                    <Text
                      fontSize={{ base: 'sm', md: 'md' }}
                      color="gray.600"
                      mt={1}
                      display={{ base: 'none', sm: 'block' }}
                    >
                      {recipe
                        ? 'Päivitä reseptin tiedot'
                        : 'Luo uusi herkullinen resepti'}
                    </Text>
                  </Box>
                </HStack>
                <Button
                  onClick={handleSave}
                  loading={loading}
                  loadingText="Tallennetaan..."
                  colorPalette="orange"
                  size={{ base: 'md', md: 'lg' }}
                  px={{ base: 4, md: 8 }}
                  boxShadow="lg"
                  flexShrink={0}
                  w={{ base: 'full', sm: 'auto' }}
                >
                  <Save size={20} />
                  Tallenna
                </Button>
              </HStack>
            </VStack>
          </Card.Body>
        </Card.Root>

        {!recipe && (
          <Card.Root
            boxShadow="md"
            borderWidth={1}
            borderColor="blue.200"
            bg="gradient-to-r"
            gradientFrom="blue.50"
            gradientTo="cyan.50"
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
                <Text fontSize="sm" color="gray.600" fontStyle="italic">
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
                      onChange={e => setScrapingUrl(e.target.value)}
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
                    onClick={handleScrapeRecipe}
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
                <HStack
                  gap={3}
                  align="end"
                  display={{ base: 'none', md: 'flex' }}
                >
                  <Field label="Reseptin URL" flex={1}>
                    <Input
                      value={scrapingUrl}
                      onChange={e => setScrapingUrl(e.target.value)}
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
                    onClick={handleScrapeRecipe}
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
        )}

        {showManualImport && !recipe && (
          <Card.Root
            boxShadow="md"
            borderWidth={1}
            borderColor="yellow.200"
            bg="gradient-to-r"
            gradientFrom="yellow.50"
            gradientTo="orange.50"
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
                <Text fontSize="sm" color="gray.700" fontWeight="medium">
                  AI-haku ei onnistunut. Voit kopioida reseptin tiedot
                  manuaalisesti:
                </Text>
                <VStack gap={3} align="stretch" fontSize="sm" color="gray.600">
                  <Text>
                    <strong>1.</strong> Avaa reseptisivu toisessa välilehdessä
                  </Text>
                  <Text>
                    <strong>2.</strong> Kopioi reseptin nimi ja liitä se
                    "Reseptin nimi" -kenttään alapuolella
                  </Text>
                  <Text>
                    <strong>3.</strong> Kopioi ainesosat yksi kerrallaan
                    "Ainesosat" -osioon
                  </Text>
                  <Text>
                    <strong>4.</strong> Kopioi valmistusohjeet vaihe kerrallaan
                    "Valmistusohjeet" -osioon
                  </Text>
                </VStack>
                <HStack gap={3} justify="end">
                  <Button
                    onClick={() => setShowManualImport(false)}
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

        <Card.Root {...sectionCardProps}>
          <Card.Header pb={4}>
            <HStack gap={2} align="center">
              <Badge
                colorPalette={getSectionColor('basic')}
                variant="subtle"
                px={3}
                py={1}
              >
                Perustiedot
              </Badge>
            </HStack>
          </Card.Header>
          <Card.Body pt={0}>
            <Grid
              templateColumns={{ base: '1fr', md: '2fr 1fr' }}
              gap={{ base: 4, md: 6 }}
            >
              <GridItem colSpan={{ base: 1, md: 1 }}>
                <Field label="Reseptin nimi" required errorText={errors.name}>
                  <Input
                    value={name}
                    onChange={e => {
                      setName(e.target.value);
                      if (errors.name) {
                        setErrors(prev => ({ ...prev, name: undefined }));
                      }
                    }}
                    placeholder="Esim. Mummin pannukakut"
                    size={{ base: 'md', md: 'lg' }}
                    borderColor="gray.300"
                    _focus={{
                      borderColor: 'orange.400',
                      boxShadow: '0 0 0 1px orange.400',
                    }}
                  />
                </Field>
              </GridItem>
              <GridItem colSpan={{ base: 1, md: 1 }} w="full">
                <Field label="Annokset" optionalText=" (valinnainen)">
                  <Input
                    type="number"
                    min={1}
                    value={servings}
                    onChange={e => {
                      const val = e.target.value;
                      setServings(val === '' ? '' : parseInt(val, 10) || '');
                    }}
                    placeholder="Esim. 4"
                    size={{ base: 'md', md: 'lg' }}
                    borderColor="gray.300"
                    _focus={{
                      borderColor: 'orange.400',
                      boxShadow: '0 0 0 1px orange.400',
                    }}
                  />
                </Field>
              </GridItem>
              <GridItem colSpan={{ base: 1, md: 1 }} w="full">
                <Field label="Kategoria" required errorText={errors.category}>
                  <Box w="full">
                    <select
                      value={category}
                      onChange={e => {
                        setCategory(e.target.value);
                        if (errors.category) {
                          setErrors(prev => ({ ...prev, category: undefined }));
                        }
                      }}
                      style={{
                        width: '100%',
                        height: '2.5rem',
                        padding: '0 48px 0 12px', // Right padding for dropdown arrow
                        border: '1px solid #D1D5DB',
                        borderRadius: '0.375rem',
                        fontSize: '1rem',
                        background: 'white',
                        color: '#374151',
                        cursor: 'pointer',
                        outline: 'none',
                        appearance: 'none', // Remove default browser styling
                        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                        backgroundPosition: 'right 12px center',
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: '16px',
                      }}
                      onFocus={e => {
                        e.target.style.borderColor = '#FB923C';
                        e.target.style.boxShadow = '0 0 0 1px #FB923C';
                      }}
                      onBlur={e => {
                        e.target.style.borderColor = '#D1D5DB';
                        e.target.style.boxShadow = 'none';
                      }}
                    >
                      <option value="">Valitse kategoria</option>
                      {RECIPE_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </Box>
                </Field>
              </GridItem>
            </Grid>
          </Card.Body>
        </Card.Root>

        {/* Multi-component toggle */}
        <Card.Root
          {...sectionCardProps}
          bg="gradient-to-r"
          gradientFrom="orange.50"
          gradientTo="gray.50"
        >
          <Card.Header pb={4}>
            <HStack gap={2} align="center">
              <Badge colorPalette="orange" variant="subtle" px={3} py={1}>
                <Layers size={14} />
                Reseptin tyyppi
              </Badge>
            </HStack>
          </Card.Header>
          <Card.Body pt={0}>
            <VStack gap={4} align="stretch">
              <Text fontSize="sm" color="gray.600" fontStyle="italic">
                Onko reseptissä useita komponentteja? (esim. kakku + kuorrute,
                taikina + täyte)
              </Text>
              <VStack
                gap={3}
                align="stretch"
                display={{ base: 'flex', md: 'none' }}
              >
                <Button
                  onClick={toggleMultiComponent}
                  variant={isMultiComponent ? 'solid' : 'outline'}
                  colorPalette="orange"
                  size="sm"
                  w="full"
                >
                  <Layers size={16} />
                  {isMultiComponent
                    ? 'Useita komponentteja'
                    : 'Yksinkertainen resepti'}
                </Button>
                <Text fontSize="sm" color="gray.600" textAlign="center">
                  {isMultiComponent
                    ? 'Jaa resepti komponentteihin (esim. "Kakku" ja "Toffeetäyte")'
                    : 'Perinteinen resepti: yksi ainesosalista ja ohjeet'}
                </Text>
              </VStack>
              <HStack
                gap={4}
                align="center"
                display={{ base: 'none', md: 'flex' }}
              >
                <Button
                  onClick={toggleMultiComponent}
                  variant={isMultiComponent ? 'solid' : 'outline'}
                  colorPalette="orange"
                  size="sm"
                  flexShrink={0}
                >
                  <Layers size={16} />
                  {isMultiComponent
                    ? 'Useita komponentteja'
                    : 'Yksinkertainen resepti'}
                </Button>
                <Text fontSize="sm" color="gray.600">
                  {isMultiComponent
                    ? 'Jaa resepti komponentteihin (esim. "Kakku" ja "Toffeetäyte")'
                    : 'Perinteinen resepti: yksi ainesosalista ja ohjeet'}
                </Text>
              </HStack>
              {errors.components && (
                <Text fontSize="sm" color="red.500" fontWeight="medium">
                  {errors.components}
                </Text>
              )}
            </VStack>
          </Card.Body>
        </Card.Root>

        {!isMultiComponent && (
          <>
            <Card.Root {...sectionCardProps}>
              <Card.Header pb={4}>
                <Flex
                  direction={{ base: 'column', sm: 'row' }}
                  align={{ base: 'stretch', sm: 'center' }}
                  justify="space-between"
                  gap={3}
                  w="full"
                >
                  <HStack gap={2} align="center" flexWrap="wrap" minW={0}>
                    <Badge
                      colorPalette={getSectionColor('ingredients')}
                      variant="subtle"
                      px={3}
                      py={1}
                    >
                      Ainesosat
                    </Badge>
                    {errors.ingredients && (
                      <Text fontSize="sm" color="red.500" fontWeight="medium">
                        {errors.ingredients}
                      </Text>
                    )}
                  </HStack>
                  <Button
                    size="sm"
                    onClick={addIngredient}
                    variant="outline"
                    colorPalette="orange"
                    boxShadow="sm"
                    flexShrink={0}
                    w={{ base: 'full', sm: 'auto' }}
                  >
                    <Plus size={16} />
                    Lisää ainesosa
                  </Button>
                </Flex>
              </Card.Header>
              <Card.Body pt={0}>
                <VStack gap={4} align="stretch">
                  <Text fontSize="sm" color="gray.600" fontStyle="italic">
                    Lisää kaikki tarvittavat ainesosat määrineen
                  </Text>
                  <VStack gap={3} align="stretch">
                    {ingredients.map((ingredient, index) => (
                      <HStack
                        key={index}
                        gap={2}
                        p={{ base: 2, md: 3 }}
                        bg="gray.50"
                        borderRadius="lg"
                        borderWidth={1}
                        borderColor="gray.200"
                        align="center"
                        w="full"
                        minW={0}
                      >
                        <Box
                          minW={8}
                          h={8}
                          bg="green.100"
                          color="green.700"
                          borderRadius="full"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          fontSize="sm"
                          fontWeight="semibold"
                          flexShrink={0}
                        >
                          {index + 1}
                        </Box>
                        <Box flex={1} minW={0}>
                          <Input
                            value={ingredient}
                            onChange={e => {
                              updateIngredient(index, e.target.value);
                              if (errors.ingredients) {
                                setErrors(prev => ({
                                  ...prev,
                                  ingredients: undefined,
                                }));
                              }
                            }}
                            placeholder={`Esim. 2 dl vehnäjauhoja`}
                            size={{ base: 'md', md: 'lg' }}
                            w="full"
                            minW={0}
                            bg="white"
                            borderColor="gray.300"
                            _focus={{
                              borderColor: 'green.400',
                              boxShadow: '0 0 0 1px green.400',
                            }}
                          />
                        </Box>
                        {ingredients.length > 1 && (
                          <IconButton
                            onClick={() => removeIngredient(index)}
                            variant="ghost"
                            colorPalette="red"
                            aria-label="Poista ainesosa"
                            size={{ base: 'md', md: 'lg' }}
                            flexShrink={0}
                          >
                            <X size={18} />
                          </IconButton>
                        )}
                      </HStack>
                    ))}
                  </VStack>
                </VStack>
              </Card.Body>
            </Card.Root>

            <Card.Root {...sectionCardProps}>
              <Card.Header pb={4}>
                <Flex
                  direction={{ base: 'column', sm: 'row' }}
                  align={{ base: 'stretch', sm: 'center' }}
                  justify="space-between"
                  gap={3}
                  w="full"
                >
                  <HStack gap={2} align="center" flexWrap="wrap" minW={0}>
                    <Badge
                      colorPalette={getSectionColor('steps')}
                      variant="subtle"
                      px={3}
                      py={1}
                    >
                      Valmistusohjeet
                    </Badge>
                    {errors.steps && (
                      <Text fontSize="sm" color="red.500" fontWeight="medium">
                        {errors.steps}
                      </Text>
                    )}
                  </HStack>
                  <Button
                    size="sm"
                    onClick={addStep}
                    variant="outline"
                    colorPalette="orange"
                    boxShadow="sm"
                    flexShrink={0}
                    w={{ base: 'full', sm: 'auto' }}
                  >
                    <Plus size={16} />
                    <Text display={{ base: 'none', sm: 'inline' }}>
                      Lisää vaihe
                    </Text>
                    <Text display={{ base: 'inline', sm: 'none' }}>Lisää</Text>
                  </Button>
                </Flex>
              </Card.Header>
              <Card.Body pt={0}>
                <VStack gap={4} align="stretch">
                  <Text fontSize="sm" color="gray.600" fontStyle="italic">
                    Kirjoita selkeät vaiheittaiset ohjeet reseptin
                    valmistamiseen
                  </Text>
                  <VStack gap={4} align="stretch">
                    {steps.map((step, index) => (
                      <Box
                        key={index}
                        p={{ base: 3, md: 4 }}
                        bg="gray.50"
                        borderRadius="lg"
                        borderWidth={1}
                        borderColor="gray.200"
                      >
                        <VStack
                          gap={{ base: 3, md: 2 }}
                          align="stretch"
                          w="full"
                        >
                          <HStack gap={2} align="center" w="full" minW={0}>
                            <Box
                              minW={{ base: 8, md: 10 }}
                              h={{ base: 8, md: 10 }}
                              bg="blue.100"
                              color="blue.700"
                              borderRadius="full"
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                              fontSize={{ base: 'sm', md: 'md' }}
                              fontWeight="bold"
                              flexShrink={0}
                            >
                              {index + 1}
                            </Box>
                            <Text
                              fontSize={{ base: 'sm', md: 'sm' }}
                              fontWeight="semibold"
                              color="gray.700"
                              flex={1}
                              minW={0}
                            >
                              Vaihe {index + 1}
                            </Text>
                            {steps.length > 1 && (
                              <IconButton
                                onClick={() => removeStep(index)}
                                variant="ghost"
                                colorPalette="red"
                                aria-label="Poista vaihe"
                                size={{ base: 'md', md: 'md' }}
                                flexShrink={0}
                              >
                                <X size={16} />
                              </IconButton>
                            )}
                          </HStack>
                          <Box w="full" minW={0}>
                            <Textarea
                              value={step}
                              onChange={e => {
                                updateStep(index, e.target.value);
                                if (errors.steps) {
                                  setErrors(prev => ({
                                    ...prev,
                                    steps: undefined,
                                  }));
                                }
                              }}
                              placeholder="Kuvaile tarkasti mitä tässä vaiheessa tehdään..."
                              minH={{ base: '120px', md: '100px' }}
                              resize="vertical"
                              w="full"
                              maxW="100%"
                              bg="white"
                              borderColor="gray.300"
                              fontSize={{ base: 'md', md: 'md' }}
                              lineHeight={{ base: '1.6', md: '1.5' }}
                              px={{ base: 3, md: 3 }}
                              py={{ base: 3, md: 2 }}
                              wordBreak="break-word"
                              _focus={{
                                borderColor: 'blue.400',
                                boxShadow: '0 0 0 1px blue.400',
                              }}
                            />
                          </Box>
                        </VStack>
                      </Box>
                    ))}
                  </VStack>
                </VStack>
              </Card.Body>
            </Card.Root>
          </>
        )}

        {/* Multi-component sections */}
        {isMultiComponent && (
          <Card.Root {...sectionCardProps} overflow="hidden">
            <Card.Header pb={4}>
              <Flex
                direction={{ base: 'column', sm: 'row' }}
                align={{ base: 'stretch', sm: 'center' }}
                justify="space-between"
                gap={3}
                w="full"
              >
                <Badge
                  colorPalette="orange"
                  variant="subtle"
                  px={3}
                  py={1}
                  alignSelf={{ base: 'flex-start', sm: 'center' }}
                  flexShrink={0}
                >
                  <HStack gap={1}>
                    <Layers size={14} />
                    <Text as="span">Reseptin komponentit</Text>
                  </HStack>
                </Badge>
                <Button
                  size="sm"
                  onClick={addComponent}
                  variant="outline"
                  colorPalette="orange"
                  boxShadow="sm"
                  w={{ base: 'full', sm: 'auto' }}
                  flexShrink={0}
                >
                  <Plus size={16} />
                  Lisää komponentti
                </Button>
              </Flex>
            </Card.Header>
            <Card.Body pt={0} overflow="hidden">
              <VStack gap={{ base: 4, md: 6 }} align="stretch" w="full">
                {components.length === 0 && (
                  <Text fontSize="sm" color="gray.500" fontStyle="italic">
                    Lisää ensimmäinen komponentti (esim. &quot;Kakku&quot;,
                    &quot;Toffeetäyte&quot;)
                  </Text>
                )}
                {components.map((component, componentIndex) => (
                  <Box
                    key={componentIndex}
                    p={{ base: 3, md: 5 }}
                    bg="gradient-to-r"
                    gradientFrom="orange.50"
                    gradientTo="gray.50"
                    borderRadius="xl"
                    borderWidth={{ base: 1, md: 2 }}
                    borderColor="orange.200"
                    position="relative"
                    w="full"
                    minW={0}
                    overflow="hidden"
                  >
                    <VStack gap={{ base: 4, md: 5 }} align="stretch" w="full">
                      <Flex
                        direction={{ base: 'column', md: 'row' }}
                        gap={3}
                        align={{ base: 'stretch', md: 'flex-start' }}
                        justify="space-between"
                        w="full"
                        minW={0}
                      >
                        <Box flex={1} minW={0} w="full">
                          <Field label="Komponentin nimi">
                            <HStack gap={2} w="full" minW={0} align="center">
                              <Box
                                minW={8}
                                h={8}
                                bg="orange.100"
                                color="orange.700"
                                borderRadius="full"
                                display="flex"
                                alignItems="center"
                                justifyContent="center"
                                fontSize="sm"
                                fontWeight="bold"
                                flexShrink={0}
                              >
                                {componentIndex + 1}
                              </Box>
                              <Box flex={1} minW={0}>
                                <Input
                                  value={component.name}
                                  onChange={e =>
                                    updateComponentName(
                                      componentIndex,
                                      e.target.value
                                    )
                                  }
                                  placeholder="Esim. Kakku, Toffeetäyte, Kuorrute"
                                  size={{ base: 'md', md: 'lg' }}
                                  w="full"
                                  minW={0}
                                  bg="white"
                                  borderColor="orange.300"
                                  _focus={{
                                    borderColor: 'orange.400',
                                    boxShadow: '0 0 0 1px orange.400',
                                  }}
                                />
                              </Box>
                            </HStack>
                          </Field>
                        </Box>
                        {components.length > 1 && (
                          <IconButton
                            onClick={() => removeComponent(componentIndex)}
                            variant="ghost"
                            colorPalette="red"
                            aria-label="Poista komponentti"
                            size={{ base: 'md', md: 'lg' }}
                            alignSelf={{ base: 'flex-end', md: 'flex-start' }}
                            flexShrink={0}
                            mt={{ base: 0, md: '1.75rem' }}
                          >
                            <X size={18} />
                          </IconButton>
                        )}
                      </Flex>

                      <Box w="full" minW={0}>
                        <Flex
                          direction={{ base: 'column', sm: 'row' }}
                          align={{ base: 'stretch', sm: 'center' }}
                          justify="space-between"
                          gap={2}
                          mb={3}
                          w="full"
                        >
                          <Text
                            fontSize="md"
                            fontWeight="semibold"
                            color="gray.700"
                          >
                            Ainesosat
                          </Text>
                          <Button
                            size="sm"
                            onClick={() =>
                              addComponentIngredient(componentIndex)
                            }
                            variant="outline"
                            colorPalette="orange"
                            w={{ base: 'full', sm: 'auto' }}
                            flexShrink={0}
                          >
                            <Plus size={14} />
                            Lisää
                          </Button>
                        </Flex>
                        <VStack gap={2} align="stretch" w="full">
                          {component.ingredients.map(
                            (ingredient, ingredientIndex) => (
                              <HStack
                                key={ingredientIndex}
                                gap={2}
                                align="center"
                                w="full"
                                minW={0}
                              >
                                <Box
                                  minW={7}
                                  h={7}
                                  bg="orange.100"
                                  color="orange.700"
                                  borderRadius="full"
                                  display="flex"
                                  alignItems="center"
                                  justifyContent="center"
                                  fontSize="xs"
                                  fontWeight="semibold"
                                  flexShrink={0}
                                >
                                  {ingredientIndex + 1}
                                </Box>
                                <Box flex={1} minW={0}>
                                  <Input
                                    value={ingredient}
                                    onChange={e =>
                                      updateComponentIngredient(
                                        componentIndex,
                                        ingredientIndex,
                                        e.target.value
                                      )
                                    }
                                    placeholder="Esim. 2 dl vehnäjauhoja"
                                    size={{ base: 'md', md: 'md' }}
                                    w="full"
                                    minW={0}
                                    bg="white"
                                    borderColor="gray.300"
                                    _focus={{
                                      borderColor: 'orange.400',
                                      boxShadow: '0 0 0 1px orange.400',
                                    }}
                                  />
                                </Box>
                                {component.ingredients.length > 1 && (
                                  <IconButton
                                    onClick={() =>
                                      removeComponentIngredient(
                                        componentIndex,
                                        ingredientIndex
                                      )
                                    }
                                    variant="ghost"
                                    colorPalette="red"
                                    aria-label="Poista ainesosa"
                                    size="md"
                                    flexShrink={0}
                                  >
                                    <X size={14} />
                                  </IconButton>
                                )}
                              </HStack>
                            )
                          )}
                        </VStack>
                      </Box>

                      <Box w="full" minW={0}>
                        <Flex
                          direction={{ base: 'column', sm: 'row' }}
                          align={{ base: 'stretch', sm: 'center' }}
                          justify="space-between"
                          gap={2}
                          mb={3}
                          w="full"
                        >
                          <Text
                            fontSize="md"
                            fontWeight="semibold"
                            color="gray.700"
                          >
                            Valmistusohjeet
                          </Text>
                          <Button
                            size="sm"
                            onClick={() => addComponentStep(componentIndex)}
                            variant="outline"
                            colorPalette="orange"
                            w={{ base: 'full', sm: 'auto' }}
                            flexShrink={0}
                          >
                            <Plus size={14} />
                            Lisää
                          </Button>
                        </Flex>
                        <VStack gap={3} align="stretch" w="full">
                          {component.steps.map((step, stepIndex) => (
                            <Box
                              key={stepIndex}
                              p={{ base: 3, md: 3 }}
                              bg="white"
                              borderRadius="lg"
                              borderWidth={1}
                              borderColor="gray.200"
                              w="full"
                              minW={0}
                            >
                              <VStack gap={2} align="stretch" w="full">
                                <HStack
                                  gap={2}
                                  align="center"
                                  w="full"
                                  minW={0}
                                >
                                  <Box
                                    minW={7}
                                    h={7}
                                    bg="orange.100"
                                    color="orange.700"
                                    borderRadius="full"
                                    display="flex"
                                    alignItems="center"
                                    justifyContent="center"
                                    fontSize="xs"
                                    fontWeight="bold"
                                    flexShrink={0}
                                  >
                                    {stepIndex + 1}
                                  </Box>
                                  <Text
                                    fontSize="sm"
                                    fontWeight="semibold"
                                    color="gray.700"
                                    flex={1}
                                    minW={0}
                                  >
                                    Vaihe {stepIndex + 1}
                                  </Text>
                                  {component.steps.length > 1 && (
                                    <IconButton
                                      onClick={() =>
                                        removeComponentStep(
                                          componentIndex,
                                          stepIndex
                                        )
                                      }
                                      variant="ghost"
                                      colorPalette="red"
                                      aria-label="Poista vaihe"
                                      size="md"
                                      flexShrink={0}
                                    >
                                      <X size={14} />
                                    </IconButton>
                                  )}
                                </HStack>
                                <Textarea
                                  value={step}
                                  onChange={e =>
                                    updateComponentStep(
                                      componentIndex,
                                      stepIndex,
                                      e.target.value
                                    )
                                  }
                                  placeholder="Kuvaile tarkasti mitä tässä vaiheessa tehdään..."
                                  minH={{ base: '100px', md: '80px' }}
                                  resize="vertical"
                                  w="full"
                                  maxW="100%"
                                  minW={0}
                                  bg="white"
                                  borderColor="gray.300"
                                  fontSize={{ base: 'md', sm: 'sm' }}
                                  wordBreak="break-word"
                                  _focus={{
                                    borderColor: 'orange.400',
                                    boxShadow: '0 0 0 1px orange.400',
                                  }}
                                />
                              </VStack>
                            </Box>
                          ))}
                        </VStack>
                      </Box>
                    </VStack>
                  </Box>
                ))}
              </VStack>
            </Card.Body>
          </Card.Root>
        )}

        <Card.Root {...sectionCardProps}>
          <Card.Header pb={4}>
            <HStack gap={2} align="center">
              <Badge
                colorPalette={getSectionColor('notes')}
                variant="subtle"
                px={3}
                py={1}
              >
                Lisätietoja
              </Badge>
            </HStack>
          </Card.Header>
          <Card.Body pt={0}>
            <VStack gap={4} align="stretch">
              <Text fontSize="sm" color="gray.600" fontStyle="italic">
                Vinkkejä, muunnoksia tai muita hyödyllisiä huomioita reseptistä
              </Text>
              <Textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Esim. Voit korvata sokerin hunajalla tai lisätä marjoja makuun..."
                minH="120px"
                resize="vertical"
                size="lg"
                bg="white"
                borderColor="gray.300"
                _focus={{
                  borderColor: 'orange.400',
                  boxShadow: '0 0 0 1px orange.400',
                }}
              />
            </VStack>
          </Card.Body>
        </Card.Root>

        <Box h={4} />
      </VStack>

      <Box
        display={{ base: 'block', md: 'none' }}
        position="fixed"
        bottom={0}
        left={0}
        right={0}
        zIndex={50}
        px={4}
        py={3}
        pb="calc(0.75rem + env(safe-area-inset-bottom, 0px))"
        bg={stickyBarBg}
        backdropFilter="blur(10px)"
        borderTopWidth="1px"
        borderColor={stickyBarBorder}
      >
        <Button
          onClick={handleSave}
          loading={loading}
          loadingText="Tallennetaan..."
          colorPalette="orange"
          size="lg"
          w="full"
          boxShadow="md"
        >
          <Save size={20} />
          Tallenna
        </Button>
      </Box>
    </Container>
  );
}
