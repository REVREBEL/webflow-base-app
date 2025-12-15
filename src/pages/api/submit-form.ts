import type { APIRoute } from 'astro';
import { WebflowClient } from 'webflow-api';

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const formData = await request.json();

    // Validate required fields
    if (!formData.name || !formData.email) {
      return new Response(
        JSON.stringify({ error: 'Name and email are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get Webflow CMS credentials
    const token = locals?.runtime?.env?.WEBFLOW_CMS_SITE_API_TOKEN || import.meta.env.WEBFLOW_CMS_SITE_API_TOKEN;
    const siteId = locals?.runtime?.env?.WEBFLOW_SITE_ID || import.meta.env.WEBFLOW_SITE_ID;
    
    if (!token || !siteId) {
      console.error('Missing Webflow credentials');
      return new Response(
        JSON.stringify({ error: 'CMS configuration error' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const baseUrl = locals?.runtime?.env?.WEBFLOW_API_HOST || import.meta.env.WEBFLOW_API_HOST;
    const client = new WebflowClient({
      accessToken: token,
      ...(baseUrl && { baseUrl })
    });

    // TODO: Replace 'YOUR_COLLECTION_ID' with your actual collection ID
    // You can find this by listing collections or in the Webflow Designer
    const collectionId = 'YOUR_COLLECTION_ID';

    // Create the CMS item
    // Adjust the fieldData to match your collection's field slugs
    const item = await client.collections.items.createItem(collectionId, {
      fieldData: {
        name: formData.name,
        slug: `${formData.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
        email: formData.email,
        ...(formData.phone && { phone: formData.phone }),
        ...(formData.message && { message: formData.message }),
      }
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Form submitted successfully',
        itemId: item.id 
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error submitting form:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to submit form',
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
